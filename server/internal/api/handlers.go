package api

import (
	"bytes"
	"context"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/go-chi/chi/v5"

	"bookly-server/internal/store"
)

// defaultTables mirrors dist/api/sync/[userId].js; the app always sends its
// own list, this only matters for bare API calls.
var defaultTables = []string{"authors", "books", "book_authors", "reviews"}

// withCreatedUpdated is the table list for which pull maps c/u to
// created_at/updated_at (only books have those columns client-side).
const withCreatedUpdated = "books"

// omittedFields are stripped from pushed records before storage, matching
// omitInput() in the Vercel function. c/u are server columns: letting them
// through would leak them back on pull and shadow the real timestamps.
var omittedFields = []string{"id", "_status", "_changed", "created_at", "updated_at", "c", "u"}

const (
	maxPushBody     = 32 << 20
	maxSettingsBody = 4 << 20
	maxImportBody   = 64 << 20
)

type API struct {
	store       *store.Store
	importToken string
	backup      *backupService // nil when backup env is not configured
}

func New(s *store.Store, importToken string, backup *backupService) *API {
	return &API{store: s, importToken: importToken, backup: backup}
}

// tableChanges is the per-table pull shape; slices start empty so they
// marshal as [] and not null (the app expects arrays).
type tableChanges struct {
	Created []json.RawMessage `json:"created"`
	Updated []json.RawMessage `json:"updated"`
	Deleted []string          `json:"deleted"`
}

// Pull handles GET /api/sync/{userId}?sync=N&tables[]=… — delta pull.
func (a *API) Pull(w http.ResponseWriter, r *http.Request) {
	userID := chi.URLParam(r, "userId")
	cursor := parseCursor(r.URL.Query().Get("sync"))
	tables := parseTables(r)

	exists, err := a.store.UserExists(r.Context(), userID)
	if err != nil {
		httpError(w, r, err)
		return
	}
	if !exists {
		writeJSON(w, http.StatusNotFound, map[string]string{"message": "User doesn't exist"})
		return
	}

	result := make(map[string]*tableChanges, len(tables))
	for _, table := range tables {
		rows, err := a.store.Pull(r.Context(), userID, table, cursor)
		if err != nil {
			httpError(w, r, err)
			return
		}
		result[table] = classify(rows, cursor, table == withCreatedUpdated)
	}

	writeJSON(w, http.StatusOK, result)
}

// classify splits pulled rows exactly like getSyncData() did:
//   - created: c > cursor
//   - updated: cursor > 0 && c < cursor (c must exist)
//   - deleted: cursor > 0 && !c (tombstone; c == 0 counts, JS falsiness)
//   - a row with c == cursor is silently dropped (RTDB off-by-one quirk the
//     client's `sync - 1` push guard works around)
func classify(rows []store.Record, cursor int64, mapTimestamps bool) *tableChanges {
	tc := &tableChanges{
		Created: []json.RawMessage{},
		Updated: []json.RawMessage{},
		Deleted: []string{},
	}

	for _, row := range rows {
		created := row.C != nil && *row.C > cursor
		tombstone := row.C == nil || *row.C == 0 // JS: !b.c

		switch {
		case created:
			tc.Created = append(tc.Created, recordJSON(row, mapTimestamps))
		case cursor > 0 && !tombstone && *row.C < cursor:
			tc.Updated = append(tc.Updated, recordJSON(row, mapTimestamps))
		case cursor > 0 && tombstone:
			tc.Deleted = append(tc.Deleted, row.ID)
		}
	}

	return tc
}

// recordJSON rebuilds the client record: id + stored fields (books
// additionally get created_at/updated_at). Stored data is already the final
// jsonb object — c/u never reach it (omittedFields on push, deleted on
// import) — so the fields are spliced in as raw bytes. Decoding every record
// into a map and re-encoding it used to dominate the pull for large
// libraries (~25µs vs ~0.4µs per record here).
func recordJSON(row store.Record, mapTimestamps bool) json.RawMessage {
	data := row.Data
	if len(data) < 2 || data[0] != '{' || data[len(data)-1] != '}' {
		data = []byte("{}")
	}

	id, err := json.Marshal(row.ID)
	if err != nil {
		id = []byte(`""`)
	}

	inner := data[1 : len(data)-1]
	out := make([]byte, 0, len(inner)+len(id)+48)
	out = append(out, `{"id":`...)
	out = append(out, id...)
	if len(inner) > 0 {
		out = append(out, ',')
		out = append(out, inner...)
	}
	if mapTimestamps && row.C != nil {
		out = append(out, `,"created_at":`...)
		out = strconv.AppendInt(out, *row.C, 10)
		out = append(out, `,"updated_at":`...)
		out = strconv.AppendInt(out, row.U, 10)
	}
	out = append(out, '}')
	return out
}

// pushTable is the wire shape of one table inside a push body.
type pushTable struct {
	Created *json.RawMessage `json:"created"`
	Updated []map[string]any `json:"updated"`
	Deleted []string         `json:"deleted"`
}

// Push handles POST /api/sync/{userId}?sync=N with a body of
// {table: {created, updated, deleted}}. Like the original, tables whose
// `created` key is absent or null are skipped entirely — updates and
// deletions included.
func (a *API) Push(w http.ResponseWriter, r *http.Request) {
	userID := chi.URLParam(r, "userId")
	stamped := parseStamp(r)

	var body map[string]pushTable
	if err := decodeBody(r, maxPushBody, &body); err != nil {
		httpError(w, r, err)
		return
	}

	var tables []store.TablePush
	for table, payload := range body {
		if payload.Created == nil || isNull(*payload.Created) {
			continue
		}

		created, err := decodeObjects(*payload.Created)
		if err != nil {
			httpError(w, r, err)
			return
		}

		tp := store.TablePush{Table: table}
		for _, row := range created {
			if id, ok := row["id"].(string); ok && id != "" {
				tp.Created = append(tp.Created, store.PushRow{ID: id, Data: marshalFields(row, true)})
			}
		}
		for _, row := range payload.Updated {
			if id, ok := row["id"].(string); ok && id != "" {
				// nulls stay in the merge payload: they are key-deletion
				// instructions the SQL merge honours.
				tp.Updated = append(tp.Updated, store.PushRow{ID: id, Data: marshalFields(row, false)})
			}
		}
		tp.Deleted = payload.Deleted

		tables = append(tables, tp)
	}

	if err := a.store.ApplyPush(r.Context(), userID, stamped, tables); err != nil {
		httpError(w, r, err)
		return
	}

	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

// RemoveDeleted handles POST /api/remove-deleted/{userId} — tombstone purge.
func (a *API) RemoveDeleted(w http.ResponseWriter, r *http.Request) {
	userID := chi.URLParam(r, "userId")

	n, err := a.store.RemoveDeleted(r.Context(), userID)
	if err != nil {
		httpError(w, r, err)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "deleted": n})
}

// GetSettings handles GET /{userId}/settings.json (RTDB REST emulation).
// Missing users get a bare `null`, like the RTDB REST API; the app's
// _.isEmpty(null) guard handles it.
func (a *API) GetSettings(w http.ResponseWriter, r *http.Request) {
	userID := chi.URLParam(r, "userId")

	settings, found, err := a.store.GetSettings(r.Context(), userID)
	if err != nil {
		httpError(w, r, err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	if !found {
		_, _ = w.Write([]byte("null"))
		return
	}
	_, _ = w.Write(settings)
}

// PutSettings handles PUT /{userId}/settings.json — full replace, and the
// implicit user creation path. Echoes the stored JSON, like RTDB REST.
func (a *API) PutSettings(w http.ResponseWriter, r *http.Request) {
	userID := chi.URLParam(r, "userId")

	body, err := readBody(r, maxSettingsBody)
	if err != nil {
		httpError(w, r, err)
		return
	}
	if !json.Valid(body) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"message": "Invalid JSON"})
		return
	}

	stored, err := a.store.PutSettings(r.Context(), userID, compactObject(body))
	if err != nil {
		httpError(w, r, err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_, _ = w.Write(stored)
}

// Import handles POST /api/import with a full RTDB backup export
// ({userId: {table: {recordId: {…fields, c, u}}}}, optionally with a
// settings child). Merge semantics: backup rows win, rows absent from the
// backup survive. Guarded by X-Import-Token when IMPORT_TOKEN is set.
func (a *API) Import(w http.ResponseWriter, r *http.Request) {
	if a.importToken != "" {
		token := r.Header.Get("X-Import-Token")
		if subtle.ConstantTimeCompare([]byte(token), []byte(a.importToken)) != 1 {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"message": "Invalid import token"})
			return
		}
	}

	body, err := readBody(r, maxImportBody)
	if err != nil {
		httpError(w, r, err)
		return
	}

	userCount, recordCount, err := a.importBackup(r.Context(), body)
	if err != nil {
		httpError(w, r, err)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "users": userCount, "records": recordCount})
}

// importBackup parses an RTDB backup export and merges it into the store.
// Shared by POST /api/import and POST /api/restore.
func (a *API) importBackup(ctx context.Context, body []byte) (userCount, recordCount int, err error) {
	var backup map[string]json.RawMessage
	if err := unmarshalUseNumber(body, &backup); err != nil {
		return 0, 0, errBadRequest("Invalid JSON")
	}

	users := make([]store.ImportUser, 0, len(backup))
	for userID, userRaw := range backup {
		user, err := parseImportUser(userID, userRaw)
		if err != nil {
			return 0, 0, err
		}
		users = append(users, user)
	}

	return a.store.Import(ctx, users)
}

func parseImportUser(userID string, userRaw json.RawMessage) (store.ImportUser, error) {
	user := store.ImportUser{UserID: userID}

	var tables map[string]json.RawMessage
	if err := unmarshalUseNumber(userRaw, &tables); err != nil {
		return user, errBadRequest("invalid user node: " + userID)
	}

	for table, tableRaw := range tables {
		if table == "settings" {
			if !isNull(tableRaw) {
				user.Settings = compactObject(tableRaw)
			}
			continue
		}

		var records map[string]json.RawMessage
		if err := unmarshalUseNumber(tableRaw, &records); err != nil {
			return user, errBadRequest("invalid table node: " + userID + "/" + table)
		}

		for recordID, recordRaw := range records {
			fields := decodeObject(recordRaw)
			rec := store.ImportRecord{Table: table, ID: recordID}

			if c, ok := fields["c"].(json.Number); ok {
				if v, err := c.Int64(); err == nil {
					rec.C = &v
				}
			}
			if u, ok := fields["u"].(json.Number); ok {
				if v, err := u.Int64(); err == nil {
					rec.U = v
				}
			}

			delete(fields, "id")
			delete(fields, "c")
			delete(fields, "u")

			data, err := json.Marshal(fields)
			if err != nil {
				return user, errBadRequest("invalid record: " + userID + "/" + table + "/" + recordID)
			}
			rec.Data = data

			user.Records = append(user.Records, rec)
		}
	}

	return user, nil
}

// marshalFields cleans a pushed record: server/client-only keys always go,
// and with stripNulls so do null-valued fields (RTDB deletes keys set to
// null). Updated rows keep their nulls — they mean "delete this key" for
// the SQL merge.
func marshalFields(row map[string]any, stripNulls bool) []byte {
	cleaned := make(map[string]any, len(row))
	for key, value := range row {
		if stripNulls && value == nil {
			continue
		}
		cleaned[key] = value
	}
	for _, key := range omittedFields {
		delete(cleaned, key)
	}

	data, err := json.Marshal(cleaned)
	if err != nil {
		return []byte("{}")
	}
	return data
}

// parseCursor reads ?sync= for pulls: anything unparsable or negative is 0.
func parseCursor(raw string) int64 {
	n, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || n < 0 {
		return 0
	}
	return n
}

// parseStamp reads ?sync= for pushes: +req.query.sync || Date.now().
func parseStamp(r *http.Request) int64 {
	if n, err := strconv.ParseInt(r.URL.Query().Get("sync"), 10, 64); err == nil && n > 0 {
		return n
	}
	return time.Now().UnixMilli()
}

// parseTables reads tables[]=/tables= query params, defaulting like express
// did (req.query.tables || req.query['tables[]'] || defaultTables).
func parseTables(r *http.Request) []string {
	q := r.URL.Query()
	if tables := q["tables"]; len(tables) > 0 {
		return tables
	}
	if tables := q["tables[]"]; len(tables) > 0 {
		return tables
	}
	return defaultTables
}

type badRequestError struct{ message string }

func (e badRequestError) Error() string { return e.message }

func errBadRequest(message string) error { return badRequestError{message: message} }

func decodeBody(r *http.Request, limit int64, v any) error {
	body, err := readBody(r, limit)
	if err != nil {
		return err
	}
	if err := unmarshalUseNumber(body, v); err != nil {
		return errBadRequest("Invalid JSON")
	}
	return nil
}

func readBody(r *http.Request, limit int64) ([]byte, error) {
	body, err := io.ReadAll(http.MaxBytesReader(nil, r.Body, limit))
	if err != nil {
		return nil, errBadRequest("Invalid body")
	}
	return body, nil
}

// unmarshalUseNumber decodes JSON keeping numbers as json.Number so integer
// fidelity (ids, ms timestamps) survives a decode/encode round-trip.
func unmarshalUseNumber(data []byte, v any) error {
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.UseNumber()
	return dec.Decode(v)
}

func decodeObject(data []byte) map[string]any {
	var m map[string]any
	_ = unmarshalUseNumber(data, &m)
	if m == nil {
		return map[string]any{}
	}
	return m
}

func decodeObjects(data []byte) ([]map[string]any, error) {
	var rows []map[string]any
	if err := unmarshalUseNumber(data, &rows); err != nil {
		return nil, errBadRequest("Invalid JSON")
	}
	return rows, nil
}

// compactObject strips top-level null values and re-marshals (RTDB never
// stores null-valued keys).
func compactObject(data []byte) []byte {
	cleaned := decodeObject(data)
	for key, value := range cleaned {
		if value == nil {
			delete(cleaned, key)
		}
	}
	out, err := json.Marshal(cleaned)
	if err != nil {
		return data
	}
	return out
}

func isNull(raw json.RawMessage) bool {
	return len(raw) == 0 || bytes.Equal(bytes.TrimSpace(raw), []byte("null"))
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func httpError(w http.ResponseWriter, r *http.Request, err error) {
	var bad badRequestError
	if errors.As(err, &bad) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"message": bad.message})
		return
	}
	log.Printf("%s %s: %v", r.Method, r.URL.Path, err)
	writeJSON(w, http.StatusInternalServerError, map[string]string{"message": "Internal server error"})
}
