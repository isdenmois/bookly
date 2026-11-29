package api

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"bookly-server/internal/store"
)

// testStore connects to the Postgres from DATABASE_URL (see Makefile: it
// boots the compose db). Tests use unique user ids, so they never collide
// with each other or with real data.
func testStore(t *testing.T) *store.Store {
	t.Helper()

	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		t.Skip("DATABASE_URL not set; run `make test` in server/")
	}

	st, err := store.New(context.Background(), databaseURL)
	if err != nil {
		t.Fatalf("connect: %v", err)
	}
	t.Cleanup(st.Close)

	if err := st.Migrate(context.Background()); err != nil {
		t.Fatalf("migrate: %v", err)
	}
	return st
}

func testServer(t *testing.T, importToken string) *httptest.Server {
	t.Helper()

	return testServerWithOptions(t, Options{ImportToken: importToken})
}

func testServerWithOptions(t *testing.T, opts Options) *httptest.Server {
	t.Helper()

	handler, err := Router(testStore(t), opts)
	if err != nil {
		t.Fatalf("router: %v", err)
	}

	srv := httptest.NewServer(handler)
	t.Cleanup(srv.Close)
	return srv
}

var userSanitizer = strings.NewReplacer("/", "-", " ", "_")

func uniqueUser(t *testing.T) string {
	return fmt.Sprintf("%s-%d", userSanitizer.Replace(t.Name()), time.Now().UnixNano())
}

type response struct {
	status int
	body   []byte
	header http.Header
}

func doRequest(t *testing.T, srv *httptest.Server, method, path string, body any, headers map[string]string) response {
	t.Helper()

	var reader io.Reader
	switch v := body.(type) {
	case nil:
	case string:
		reader = strings.NewReader(v)
	default:
		raw, err := json.Marshal(v)
		if err != nil {
			t.Fatalf("marshal body: %v", err)
		}
		reader = bytes.NewReader(raw)
	}

	req, err := http.NewRequest(method, srv.URL+path, reader)
	if err != nil {
		t.Fatalf("new request: %v", err)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	for name, value := range headers {
		req.Header.Set(name, value)
	}

	resp, err := srv.Client().Do(req)
	if err != nil {
		t.Fatalf("%s %s: %v", method, path, err)
	}
	defer resp.Body.Close()

	raw, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("read body: %v", err)
	}
	return response{status: resp.StatusCode, body: raw, header: resp.Header}
}

// changes mirrors the per-table pull shape for assertions.
type changes struct {
	Created []map[string]any `json:"created"`
	Updated []map[string]any `json:"updated"`
	Deleted []string         `json:"deleted"`
}

func decodeMap(t *testing.T, data []byte) map[string]any {
	t.Helper()

	var m map[string]any
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.UseNumber()
	if err := dec.Decode(&m); err != nil {
		t.Fatalf("decode %s: %v", data, err)
	}
	return m
}

func pull(t *testing.T, srv *httptest.Server, userID string, cursor int64, tables ...string) map[string]changes {
	t.Helper()

	path := fmt.Sprintf("/api/sync/%s?sync=%d", userID, cursor)
	for _, table := range tables {
		path += "&tables[]=" + table
	}

	res := doRequest(t, srv, http.MethodGet, path, nil, nil)
	if res.status != http.StatusOK {
		t.Fatalf("pull %s: status %d, body %s", path, res.status, res.body)
	}

	var out map[string]changes
	dec := json.NewDecoder(bytes.NewReader(res.body))
	dec.UseNumber()
	if err := dec.Decode(&out); err != nil {
		t.Fatalf("decode pull %s: %v", res.body, err)
	}
	return out
}

func push(t *testing.T, srv *httptest.Server, userID string, stamped int64, body string) response {
	t.Helper()

	path := fmt.Sprintf("/api/sync/%s?sync=%d", userID, stamped)
	res := doRequest(t, srv, http.MethodPost, path, body, nil)
	if res.status != http.StatusOK {
		t.Fatalf("push %s %s: status %d, body %s", path, body, res.status, res.body)
	}
	return res
}

func putSettings(t *testing.T, srv *httptest.Server, userID string, body string) response {
	t.Helper()

	res := doRequest(t, srv, http.MethodPut, "/"+userID+"/settings.json", body, nil)
	if res.status != http.StatusOK {
		t.Fatalf("put settings: status %d, body %s", res.status, res.body)
	}
	return res
}

func findRecord(records []map[string]any, id string) map[string]any {
	for _, rec := range records {
		if rec["id"] == id {
			return rec
		}
	}
	return nil
}

func number(t *testing.T, m map[string]any, key string) json.Number {
	t.Helper()

	value, ok := m[key]
	if !ok {
		t.Fatalf("key %q missing in %v", key, m)
	}
	n, ok := value.(json.Number)
	if !ok {
		t.Fatalf("key %q is %T, want number", key, value)
	}
	return n
}

func TestPullFirstSync(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)
	putSettings(t, srv, user, `{"theme":"dark"}`)

	push(t, srv, user, 1000, `{
		"books":   {"created": [{"id": "b1", "title": "X", "rating": 5}], "updated": [], "deleted": []},
		"authors": {"created": [{"id": "a1", "name": "Y"}], "updated": [], "deleted": []}
	}`)

	result := pull(t, srv, user, 0, "books", "authors")

	books := result["books"]
	if len(books.Created) != 1 || books.Created[0]["id"] != "b1" {
		t.Fatalf("books.created = %v", books.Created)
	}
	book := books.Created[0]
	if number(t, book, "created_at").String() != "1000" {
		t.Errorf("books created_at = %v, want 1000", book["created_at"])
	}
	if number(t, book, "updated_at").String() != "1000" {
		t.Errorf("books updated_at = %v, want 1000", book["updated_at"])
	}
	if _, ok := book["c"]; ok {
		t.Errorf("books record must not expose c: %v", book)
	}
	if _, ok := book["u"]; ok {
		t.Errorf("books record must not expose u: %v", book)
	}

	authors := result["authors"]
	if len(authors.Created) != 1 || authors.Created[0]["name"] != "Y" {
		t.Fatalf("authors.created = %v", authors.Created)
	}
	if _, ok := authors.Created[0]["created_at"]; ok {
		t.Errorf("non-books tables must not get created_at: %v", authors.Created[0])
	}

	// First sync: updated/deleted are empty arrays, not null.
	for name, table := range map[string]changes{"books": books, "authors": authors} {
		if table.Updated == nil || len(table.Updated) != 0 {
			t.Errorf("%s.updated = %v, want empty array", name, table.Updated)
		}
		if table.Deleted == nil || len(table.Deleted) != 0 {
			t.Errorf("%s.deleted = %v, want empty array", name, table.Deleted)
		}
	}
}

func TestPullClassification(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)
	putSettings(t, srv, user, `{}`)

	push(t, srv, user, 1000, `{"books": {"created": [{"id": "r0", "v": 0}, {"id": "r1", "v": 1}], "updated": [], "deleted": []}}`)
	push(t, srv, user, 1500, `{"books": {"created": [{"id": "r2", "v": 1}], "updated": [{"id": "r1", "v": 2}], "deleted": ["r3"]}}`)

	// r0: c=1000 u=1000 | r1: c=1000 u=1500 | r2: c=1500 u=1500 | r3: tombstone u=1500
	books := pull(t, srv, user, 1200, "books")["books"]

	if findRecord(books.Created, "r2") == nil || len(books.Created) != 1 {
		t.Errorf("created = %v, want only r2 (c > cursor)", books.Created)
	}
	if findRecord(books.Updated, "r1") == nil {
		t.Errorf("updated = %v, want r1 (c < cursor)", books.Updated)
	}
	if len(books.Deleted) != 1 || books.Deleted[0] != "r3" {
		t.Errorf("deleted = %v, want [r3]", books.Deleted)
	}
	if findRecord(books.Updated, "r0") != nil {
		t.Errorf("r0 (u < cursor) must not be pulled: %v", books.Updated)
	}

	// RTDB off-by-one quirk: a row with c == cursor is dropped from all buckets.
	books = pull(t, srv, user, 1500, "books")["books"]
	if findRecord(books.Created, "r2") != nil || findRecord(books.Updated, "r2") != nil {
		t.Errorf("r2 (c == cursor) must be dropped: %v / %v", books.Created, books.Updated)
	}
	if findRecord(books.Updated, "r1") == nil {
		t.Errorf("updated = %v, want r1 (u == cursor is pulled, inclusive)", books.Updated)
	}

	// First sync (cursor 0): tombstones are not reported.
	books = pull(t, srv, user, 0, "books")["books"]
	if len(books.Deleted) != 0 {
		t.Errorf("deleted = %v, want empty on first sync", books.Deleted)
	}
	// r3 is a tombstone and never appears in created; r0/r1/r2 do.
	if len(books.Created) != 3 {
		t.Errorf("created = %v, want r0 r1 r2", books.Created)
	}
}

func TestPullUnknownUser(t *testing.T) {
	srv := testServer(t, "")

	res := doRequest(t, srv, http.MethodGet, "/api/sync/nobody-here?sync=0", nil, nil)
	if res.status != http.StatusNotFound {
		t.Fatalf("status = %d, want 404", res.status)
	}
	if message, _ := decodeMap(t, res.body)["message"].(string); message != "User doesn't exist" {
		t.Fatalf("body = %s, want {\"message\":\"User doesn't exist\"}", res.body)
	}
}

func TestPushUnknownUser(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)

	res := push(t, srv, user, 1000, `{"books": {"created": [{"id": "b1", "title": "X"}], "updated": [], "deleted": []}}`)
	if string(res.body) != "{\"ok\":true}\n" {
		t.Errorf("push body = %q, want {\"ok\":true}", res.body)
	}

	// The write made the user exist (RTDB auto-created paths).
	books := pull(t, srv, user, 0, "books")["books"]
	if findRecord(books.Created, "b1") == nil {
		t.Errorf("created = %v, want b1", books.Created)
	}
}

func TestPushSemantics(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)
	putSettings(t, srv, user, `{}`)

	// Seed rows at t=1000.
	push(t, srv, user, 1000, `{"books": {"created": [
		{"id": "r1", "title": "A", "extra": 1},
		{"id": "r2", "v": 1, "w": 2},
		{"id": "r3", "v": 1}
	], "updated": [], "deleted": []}}`)

	// created replaces the whole node on re-push; updated field-merges
	// (null deletes the key, c preserved, u refreshed); deleted becomes a
	// tombstone.
	push(t, srv, user, 2000, `{"books": {"created": [{"id": "r1", "title": "B"}], "updated": [{"id": "r2", "v": null}], "deleted": ["r3"]}}`)

	// server-only / client-only fields are stripped, including the c/u column
	// copies that would otherwise leak back through the pull.
	push(t, srv, user, 1000, `{"authors": {"created": [{"id": "r5", "_status": "synced", "_changed": "x", "created_at": 1, "updated_at": 2, "c": 111, "u": 222, "keep": "v"}], "updated": [], "deleted": []}}`)

	books := pull(t, srv, user, 1500, "books")["books"]

	if len(books.Created) != 1 {
		t.Fatalf("created = %v, want only r1", books.Created)
	}
	r1 := books.Created[0]
	if r1["title"] != "B" {
		t.Errorf("r1 = %v, want replaced title B", r1)
	}
	if _, ok := r1["extra"]; ok {
		t.Errorf("r1 = %v, replace must drop old fields", r1)
	}
	if number(t, r1, "created_at").String() != "2000" {
		t.Errorf("r1 created_at = %v, want 2000 (c from replace)", r1["created_at"])
	}

	r2 := findRecord(books.Updated, "r2")
	if r2 == nil {
		t.Fatalf("updated = %v, want r2", books.Updated)
	}
	if _, ok := r2["v"]; ok {
		t.Errorf("r2 = %v, null update must delete the key", r2)
	}
	if number(t, r2, "w").String() != "2" {
		t.Errorf("r2 = %v, merge must keep untouched fields", r2)
	}
	if number(t, r2, "created_at").String() != "1000" {
		t.Errorf("r2 created_at = %v, want 1000 (c preserved by merge)", r2["created_at"])
	}
	if number(t, r2, "updated_at").String() != "2000" {
		t.Errorf("r2 updated_at = %v, want 2000 (u refreshed by merge)", r2["updated_at"])
	}

	if len(books.Deleted) != 1 || books.Deleted[0] != "r3" {
		t.Errorf("deleted = %v, want [r3]", books.Deleted)
	}

	r5 := findRecord(pull(t, srv, user, 0, "authors")["authors"].Created, "r5")
	if len(r5) != 2 || r5["id"] != "r5" || r5["keep"] != "v" {
		t.Errorf("r5 = %v, want only id and keep after stripping", r5)
	}

	// A table without a created key is skipped entirely — updates included.
	push(t, srv, user, 5000, `{"authors": {"updated": [{"id": "skipped", "name": "N"}], "deleted": []}}`)
	authors := pull(t, srv, user, 4000, "authors")["authors"]
	if findRecord(authors.Updated, "skipped") != nil || len(authors.Deleted) != 0 {
		t.Errorf("skipped row exists in %v / %v, table without created must be skipped", authors.Updated, authors.Deleted)
	}

	// Missing/zero sync param stamps server time.
	push(t, srv, user, 0, `{"lists": {"created": [{"id": "now1", "name": "L"}], "updated": [], "deleted": []}}`)
	lists := pull(t, srv, user, time.Now().UnixMilli()-5000, "lists")["lists"]
	if findRecord(lists.Created, "now1") == nil {
		t.Errorf("created = %v, want now1 (stamped with server time)", lists.Created)
	}
}

func TestRemoveDeleted(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)
	putSettings(t, srv, user, `{}`)

	push(t, srv, user, 1000, `{
		"books":        {"created": [{"id": "b1", "title": "X"}], "updated": [], "deleted": []},
		"authors":      {"created": [{"id": "a1", "name": "Y"}], "updated": [], "deleted": []},
		"lists":        {"created": [{"id": "l1", "name": "Z"}], "updated": [], "deleted": []},
		"book_authors": {"created": [{"id": "ba1"}], "updated": [], "deleted": []},
		"reviews":      {"created": [{"id": "rv1", "body": "R"}], "updated": [], "deleted": []}
	}`)
	push(t, srv, user, 2000, `{
		"books":        {"created": [], "updated": [], "deleted": ["b1"]},
		"authors":      {"created": [], "updated": [], "deleted": ["a1"]},
		"lists":        {"created": [], "updated": [], "deleted": ["l1"]},
		"book_authors": {"created": [], "updated": [], "deleted": ["ba1"]},
		"reviews":      {"created": [], "updated": [], "deleted": ["rv1"]}
	}`)

	res := doRequest(t, srv, http.MethodPost, "/api/remove-deleted/"+user, nil, nil)
	if res.status != http.StatusOK {
		t.Fatalf("status = %d, body %s", res.status, res.body)
	}
	// Only book_authors, books and reviews tombstones are purged.
	if decoded := decodeMap(t, res.body); decoded["deleted"] != json.Number("3") {
		t.Fatalf("deleted = %v, want 3 (body %s)", decoded["deleted"], res.body)
	}

	result := pull(t, srv, user, 1, "books", "authors", "lists", "book_authors", "reviews")
	if len(result["books"].Deleted) != 0 || len(result["book_authors"].Deleted) != 0 || len(result["reviews"].Deleted) != 0 {
		t.Errorf("purged tombstones survived: %v", result)
	}
	if len(result["lists"].Deleted) != 1 || result["lists"].Deleted[0] != "l1" {
		t.Errorf("lists.deleted = %v, lists must not be purged", result["lists"].Deleted)
	}
	if len(result["authors"].Deleted) != 1 || result["authors"].Deleted[0] != "a1" {
		t.Errorf("authors.deleted = %v, authors must not be purged", result["authors"].Deleted)
	}

	res = doRequest(t, srv, http.MethodPost, "/api/remove-deleted/"+user, nil, nil)
	if decoded := decodeMap(t, res.body); decoded["deleted"] != json.Number("0") {
		t.Errorf("second run deleted = %v, want 0", decoded["deleted"])
	}
}

func TestSettings(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)

	// Missing user: bare null, like the RTDB REST API.
	res := doRequest(t, srv, http.MethodGet, "/"+user+"/settings.json", nil, nil)
	if res.status != http.StatusOK || strings.TrimSpace(string(res.body)) != "null" {
		t.Fatalf("get missing settings: status %d body %q, want 200 null", res.status, res.body)
	}

	// PUT stores, strips nulls and echoes the settings.
	putSettings(t, srv, user, `{"theme":"dark","font":null,"nested":{"a":1}}`)

	res = doRequest(t, srv, http.MethodGet, "/"+user+"/settings.json", nil, nil)
	stored := decodeMap(t, res.body)
	if stored["theme"] != "dark" {
		t.Errorf("theme = %v, want dark", stored["theme"])
	}
	if _, ok := stored["font"]; ok {
		t.Errorf("font = %v, null keys must be stripped", stored["font"])
	}
	if nested, ok := stored["nested"].(map[string]any); !ok || nested["a"] != json.Number("1") {
		t.Errorf("nested = %v, want {a:1}", stored["nested"])
	}

	// PUT replaces wholesale.
	putSettings(t, srv, user, `{"b":2}`)
	res = doRequest(t, srv, http.MethodGet, "/"+user+"/settings.json", nil, nil)
	stored = decodeMap(t, res.body)
	if _, ok := stored["theme"]; ok {
		t.Errorf("theme = %v, PUT must replace", stored["theme"])
	}
	if stored["b"] != json.Number("2") {
		t.Errorf("b = %v, want 2", stored["b"])
	}

	// PUT is the user bootstrap: pull stops 404ing afterwards.
	res = doRequest(t, srv, http.MethodGet, "/api/sync/"+user+"?sync=0", nil, nil)
	if res.status != http.StatusOK {
		t.Fatalf("pull after settings put: status %d body %s", res.status, res.body)
	}
}

func TestImport(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)

	// Pre-seed a row that is NOT in the backup (must survive the merge)
	// and one that IS (backup wins).
	push(t, srv, user, 1000, `{
		"books":   {"created": [{"id": "keep1", "title": "Kept"}], "updated": [], "deleted": []},
		"authors": {"created": [{"id": "exist1", "name": "Old"}], "updated": [], "deleted": []}
	}`)

	backup := `{
		"` + user + `": {
			"settings": {"theme": "dark"},
			"books": {
				"exist1": {"title": "New", "c": 5000, "u": 6000},
				"new1":   {"title": "Fresh", "c": 5000, "u": 6000},
				"gone1":  {"u": 7000}
			}
		},
		"other-user": {
			"authors": {"a1": {"name": "X", "c": 10, "u": 20}}
		}
	}`

	res := doRequest(t, srv, http.MethodPost, "/api/import", backup, nil)
	if res.status != http.StatusOK {
		t.Fatalf("import: status %d body %s", res.status, res.body)
	}
	decoded := decodeMap(t, res.body)
	if decoded["ok"] != true || decoded["users"] != json.Number("2") || decoded["records"] != json.Number("4") {
		t.Fatalf("import body = %s, want ok, users 2, records 4", res.body)
	}

	books := pull(t, srv, user, 1, "books", "authors")["books"]

	exist1 := findRecord(books.Created, "exist1")
	if exist1 == nil || exist1["title"] != "New" {
		t.Errorf("exist1 = %v, want backup-wins title New", exist1)
	}
	if number(t, exist1, "created_at").String() != "5000" {
		t.Errorf("exist1 created_at = %v, want imported c", exist1["created_at"])
	}
	if findRecord(books.Created, "new1") == nil {
		t.Errorf("new1 missing from created: %v", books.Created)
	}
	if findRecord(books.Created, "keep1") == nil {
		t.Errorf("keep1 missing from created: rows absent from backup must survive: %v", books.Created)
	}
	if len(books.Deleted) != 1 || books.Deleted[0] != "gone1" {
		t.Errorf("deleted = %v, want imported tombstone gone1", books.Deleted)
	}

	res = doRequest(t, srv, http.MethodGet, "/"+user+"/settings.json", nil, nil)
	if theme, _ := decodeMap(t, res.body)["theme"].(string); theme != "dark" {
		t.Errorf("settings = %s, want imported theme dark", res.body)
	}

	// Second user exists through its imported records.
	res = doRequest(t, srv, http.MethodGet, "/api/sync/other-user?sync=0&tables[]=authors", nil, nil)
	if res.status != http.StatusOK {
		t.Fatalf("pull other-user: status %d body %s", res.status, res.body)
	}

	// Re-import is idempotent.
	res = doRequest(t, srv, http.MethodPost, "/api/import", backup, nil)
	if res.status != http.StatusOK {
		t.Fatalf("re-import: status %d body %s", res.status, res.body)
	}
}

func TestImportToken(t *testing.T) {
	srv := testServer(t, "secret-token")

	body := `{"u": {"authors": {"a1": {"name": "X", "c": 1, "u": 2}}}}`

	for name, headers := range map[string]map[string]string{
		"no header":    nil,
		"wrong header": {"X-Import-Token": "wrong"},
	} {
		res := doRequest(t, srv, http.MethodPost, "/api/import", body, headers)
		if res.status != http.StatusUnauthorized {
			t.Errorf("%s: status = %d, want 401", name, res.status)
		}
	}

	res := doRequest(t, srv, http.MethodPost, "/api/import", body, map[string]string{"X-Import-Token": "secret-token"})
	if res.status != http.StatusOK {
		t.Fatalf("correct token: status %d body %s", res.status, res.body)
	}
}

func TestTablesParam(t *testing.T) {
	srv := testServer(t, "")
	user := uniqueUser(t)
	putSettings(t, srv, user, `{}`)

	push(t, srv, user, 1000, `{
		"books":   {"created": [{"id": "b1", "title": "X"}], "updated": [], "deleted": []},
		"authors": {"created": [{"id": "a1", "name": "Y"}], "updated": [], "deleted": []}
	}`)

	// tables[]=books only
	res := doRequest(t, srv, http.MethodGet, "/api/sync/"+user+"?sync=0&tables[]=books", nil, nil)
	if decoded := decodeMap(t, res.body); len(decoded) != 1 {
		t.Errorf("tables[]=books returns %d tables, want 1: %s", len(decoded), res.body)
	}

	// plain tables=authors also works
	res = doRequest(t, srv, http.MethodGet, "/api/sync/"+user+"?sync=0&tables=authors", nil, nil)
	if decoded := decodeMap(t, res.body); len(decoded) != 1 {
		t.Errorf("tables=authors returns %d tables, want 1: %s", len(decoded), res.body)
	}

	// no tables → default set
	res = doRequest(t, srv, http.MethodGet, "/api/sync/"+user+"?sync=0", nil, nil)
	if decoded := decodeMap(t, res.body); len(decoded) != len(defaultTables) {
		t.Errorf("default tables returns %d tables, want %d: %s", len(decoded), len(defaultTables), res.body)
	}
}

func TestCORSPreflight(t *testing.T) {
	srv := testServer(t, "")

	res := doRequest(t, srv, http.MethodOptions, "/api/sync/user", nil, nil)
	if res.status != http.StatusNoContent {
		t.Fatalf("preflight status = %d, want 204", res.status)
	}
	if origin := res.header.Get("Access-Control-Allow-Origin"); origin != "*" {
		t.Errorf("Access-Control-Allow-Origin = %q, want *", origin)
	}

	res = doRequest(t, srv, http.MethodGet, "/api/sync/nobody?sync=0", nil, nil)
	if origin := res.header.Get("Access-Control-Allow-Origin"); origin != "*" {
		t.Errorf("simple request Access-Control-Allow-Origin = %q, want *", origin)
	}
}
