package api

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"sort"
	"strings"
	"sync"
	"testing"
	"time"

	"golang.org/x/oauth2"

	"bookly-server/internal/firebase"
)

// fakeFirebase emulates the RTDB REST endpoints used for backups.
type fakeFirebase struct {
	mu         sync.Mutex
	data       map[string]string
	queries    []string
	failPut    bool
	failList   bool
	failGet    bool
	failDelete bool
}

func (f *fakeFirebase) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()

	f.queries = append(f.queries, r.URL.RawQuery)

	if r.URL.Query().Get("access_token") != "test-token" {
		http.Error(w, `{"error":"Unauthorized request."}`, http.StatusUnauthorized)
		return
	}

	path := strings.TrimSuffix(strings.TrimPrefix(r.URL.Path, "/"), ".json")
	shallow := r.URL.Query().Get("shallow") == "true"

	switch {
	case f.failPut && r.Method == http.MethodPut,
		f.failList && r.Method == http.MethodGet && shallow,
		f.failGet && r.Method == http.MethodGet && !shallow,
		f.failDelete && r.Method == http.MethodDelete:
		http.Error(w, `{"error":"boom"}`, http.StatusInternalServerError)
		return
	}

	switch r.Method {
	case http.MethodPut:
		body, _ := io.ReadAll(r.Body)
		f.data[path] = string(body)
		if r.URL.Query().Get("print") == "silent" {
			_, _ = w.Write([]byte("null"))
			return
		}
		_, _ = w.Write(body)

	case http.MethodGet:
		if shallow {
			children := map[string]bool{}
			for key := range f.data {
				rest, ok := strings.CutPrefix(key, path+"/")
				if !ok {
					continue
				}
				child, _, _ := strings.Cut(rest, "/")
				children[child] = true
			}
			if len(children) == 0 {
				_, _ = w.Write([]byte("null"))
				return
			}
			_ = json.NewEncoder(w).Encode(children)
			return
		}
		value, ok := f.data[path]
		if !ok {
			_, _ = w.Write([]byte("null"))
			return
		}
		_, _ = w.Write([]byte(value))

	case http.MethodDelete:
		delete(f.data, path)
		_, _ = w.Write([]byte("null"))

	default:
		w.WriteHeader(http.StatusMethodNotAllowed)
	}
}

func (f *fakeFirebase) snapshotNames() []string {
	f.mu.Lock()
	defer f.mu.Unlock()

	names := []string{}
	for key := range f.data {
		if name, ok := strings.CutPrefix(key, "backups/"); ok {
			names = append(names, name)
		}
	}
	sort.Strings(names)
	return names
}

func (f *fakeFirebase) snapshot(t *testing.T, name string) map[string]any {
	t.Helper()

	f.mu.Lock()
	raw, ok := f.data["backups/"+name]
	f.mu.Unlock()
	if !ok {
		t.Fatalf("snapshot %q not written to Firebase", name)
	}
	return decodeMap(t, []byte(raw))
}

// newBackupServer wires a test API to an in-memory Firebase.
func newBackupServer(t *testing.T, opts Options) (*httptest.Server, *fakeFirebase) {
	t.Helper()

	fb := &fakeFirebase{data: map[string]string{}}
	fbSrv := httptest.NewServer(fb)
	t.Cleanup(fbSrv.Close)

	client, err := firebase.NewClientWithTokenSource(
		fbSrv.URL,
		oauth2.StaticTokenSource(&oauth2.Token{AccessToken: "test-token"}),
		fbSrv.Client(),
	)
	if err != nil {
		t.Fatalf("firebase client: %v", err)
	}

	opts.BackupToken = "backup-secret"
	opts.FirebaseDBURL = fbSrv.URL
	opts.FirebaseCredentials = "ignored-for-injected-client"
	opts.firebaseClient = client

	return testServerWithOptions(t, opts), fb
}

func backupHeaders() map[string]string {
	return map[string]string{"X-Backup-Token": "backup-secret"}
}

func TestBackupAndRestore(t *testing.T) {
	srv, fb := newBackupServer(t, Options{})
	ctxUser := uniqueUser(t)

	putSettings(t, srv, ctxUser, `{"theme":"dark"}`)
	push(t, srv, ctxUser, 1000, `{
		"books":   {"created": [{"id": "b1", "title": "Original"}], "updated": [], "deleted": []},
		"authors": {"created": [{"id": "a1", "name": "Author"}], "updated": [], "deleted": []}
	}`)
	push(t, srv, ctxUser, 1100, `{"books": {"created": [], "updated": [], "deleted": ["b2"]}}`)

	res := doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("backup: status %d body %s", res.status, res.body)
	}

	info := decodeMap(t, res.body)
	if info["ok"] != true {
		t.Errorf("backup ok = %v, want true", info["ok"])
	}
	snapshot, _ := info["snapshot"].(string)
	if snapshot == "" {
		t.Fatalf("backup snapshot missing: %s", res.body)
	}
	if numberInt(t, info, "users") < 1 {
		t.Errorf("users = %v, want >= 1", info["users"])
	}
	if numberInt(t, info, "records") < 3 {
		t.Errorf("records = %v, want >= 3", info["records"])
	}
	if numberInt(t, info, "bytes") == 0 {
		t.Error("bytes = 0, want the dump size")
	}

	if names := fb.snapshotNames(); len(names) != 1 || names[0] != snapshot {
		t.Fatalf("firebase snapshots = %v, want [%s]", names, snapshot)
	}

	// The dump is a full RTDB export: settings, live records with c/u and
	// tombstones with u only.
	dump := fb.snapshot(t, snapshot)
	userNode, _ := dump[ctxUser].(map[string]any)
	if userNode == nil {
		t.Fatalf("dump has no node for %s: %v", ctxUser, dump)
	}
	settings, _ := userNode["settings"].(map[string]any)
	if settings["theme"] != "dark" {
		t.Errorf("dump settings = %v, want theme dark", userNode["settings"])
	}
	books, _ := userNode["books"].(map[string]any)
	b1, _ := books["b1"].(map[string]any)
	if b1["title"] != "Original" {
		t.Errorf("dump b1 = %v, want title Original", b1)
	}
	if number(t, b1, "c").String() != "1000" || number(t, b1, "u").String() != "1000" {
		t.Errorf("dump b1 timestamps = c %v u %v, want 1000/1000", b1["c"], b1["u"])
	}
	b2, _ := books["b2"].(map[string]any)
	if _, ok := b2["c"]; ok {
		t.Errorf("tombstone b2 has c: %v", b2)
	}
	if number(t, b2, "u").String() != "1100" {
		t.Errorf("tombstone b2 u = %v, want 1100", b2["u"])
	}

	// Local change after the backup, then restore it away (merge semantics).
	push(t, srv, ctxUser, 2000, `{"books": {"created": [], "updated": [{"id": "b1", "title": "Changed"}], "deleted": []}}`)
	changed := pull(t, srv, ctxUser, 1, "books")["books"]
	if b1 := findRecord(changed.Created, "b1"); b1 == nil || b1["title"] != "Changed" {
		t.Fatalf("pre-restore b1 = %v, want Changed", b1)
	}

	res = doRequest(t, srv, http.MethodPost, "/api/restore", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("restore: status %d body %s", res.status, res.body)
	}
	restored := decodeMap(t, res.body)
	if restored["snapshot"] != snapshot {
		t.Errorf("restore snapshot = %v, want %s", restored["snapshot"], snapshot)
	}
	if numberInt(t, restored, "records") < 3 {
		t.Errorf("restore records = %v, want >= 3", restored["records"])
	}

	after := pull(t, srv, ctxUser, 1, "books")["books"]
	if b1 := findRecord(after.Created, "b1"); b1 == nil || b1["title"] != "Original" {
		t.Errorf("post-restore b1 = %v, want Original", b1)
	}
	if len(after.Deleted) == 0 || after.Deleted[0] != "b2" {
		t.Errorf("post-restore deleted = %v, want tombstone b2", after.Deleted)
	}
}

func TestBackupRetention(t *testing.T) {
	now := time.Date(2026, 11, 19, 12, 0, 0, 0, time.UTC)
	srv, fb := newBackupServer(t, Options{BackupKeep: 2, now: func() time.Time { return now }})

	var created []string
	for i := 0; i < 3; i++ {
		res := doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
		if res.status != http.StatusOK {
			t.Fatalf("backup %d: status %d body %s", i, res.status, res.body)
		}
		created = append(created, decodeMap(t, res.body)["snapshot"].(string))
		now = now.Add(time.Hour)
	}

	names := fb.snapshotNames()
	want := []string{created[1], created[2]}
	if len(names) != len(want) || names[0] != want[0] || names[1] != want[1] {
		t.Errorf("snapshots = %v, want newest two %v", names, want)
	}
}

func TestBackupList(t *testing.T) {
	now := time.Date(2026, 11, 19, 12, 0, 0, 0, time.UTC)
	srv, _ := newBackupServer(t, Options{now: func() time.Time { return now }})

	var created []string
	for i := 0; i < 3; i++ {
		res := doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
		if res.status != http.StatusOK {
			t.Fatalf("backup %d: status %d body %s", i, res.status, res.body)
		}
		created = append(created, decodeMap(t, res.body)["snapshot"].(string))
		now = now.Add(time.Hour)
	}

	res := doRequest(t, srv, http.MethodGet, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("list: status %d body %s", res.status, res.body)
	}
	listed, _ := decodeMap(t, res.body)["snapshots"].([]any)
	want := []string{created[2], created[1], created[0]}
	if len(listed) != len(want) {
		t.Fatalf("snapshots = %v, want %v", listed, want)
	}
	for i := range want {
		if listed[i] != want[i] {
			t.Errorf("snapshots[%d] = %v, want %s (newest first)", i, listed[i], want[i])
		}
	}
}

func TestBackupAuth(t *testing.T) {
	srv, _ := newBackupServer(t, Options{})

	for _, req := range []struct{ method, path string }{
		{http.MethodPost, "/api/backup"},
		{http.MethodGet, "/api/backup"},
		{http.MethodPost, "/api/restore"},
	} {
		for name, headers := range map[string]map[string]string{
			"no header":    nil,
			"wrong header": {"X-Backup-Token": "wrong"},
		} {
			res := doRequest(t, srv, req.method, req.path, nil, headers)
			if res.status != http.StatusUnauthorized {
				t.Errorf("%s %s %s: status = %d, want 401", req.method, req.path, name, res.status)
			}
		}
	}
}

func TestBackupNotConfigured(t *testing.T) {
	srv := testServer(t, "")

	for _, req := range []struct{ method, path string }{
		{http.MethodPost, "/api/backup"},
		{http.MethodGet, "/api/backup"},
		{http.MethodPost, "/api/restore"},
	} {
		res := doRequest(t, srv, req.method, req.path, nil, nil)
		if res.status != http.StatusServiceUnavailable {
			t.Errorf("%s %s: status = %d, want 503", req.method, req.path, res.status)
		}
		if !strings.Contains(string(res.body), "not configured") {
			t.Errorf("%s %s: body = %s, want a not-configured message", req.method, req.path, res.body)
		}
	}
}

func TestRestoreSnapshotSelection(t *testing.T) {
	now := time.Date(2026, 11, 19, 12, 0, 0, 0, time.UTC)
	srv, _ := newBackupServer(t, Options{now: func() time.Time { return now }})
	user := uniqueUser(t)

	putSettings(t, srv, user, `{}`)
	push(t, srv, user, 1000, `{"books": {"created": [{"id": "b1", "title": "First"}], "updated": [], "deleted": []}}`)
	res := doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("first backup: status %d body %s", res.status, res.body)
	}
	first := decodeMap(t, res.body)["snapshot"].(string)

	push(t, srv, user, 2000, `{"books": {"created": [], "updated": [{"id": "b1", "title": "Second"}], "deleted": []}}`)
	now = now.Add(time.Hour)
	res = doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("second backup: status %d body %s", res.status, res.body)
	}
	second := decodeMap(t, res.body)["snapshot"].(string)

	push(t, srv, user, 3000, `{"books": {"created": [], "updated": [{"id": "b1", "title": "Third"}], "deleted": []}}`)

	// Explicit older snapshot.
	res = doRequest(t, srv, http.MethodPost, "/api/restore?snapshot="+first, nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("restore first: status %d body %s", res.status, res.body)
	}
	if got := findRecord(pull(t, srv, user, 1, "books")["books"].Created, "b1"); got == nil || got["title"] != "First" {
		t.Errorf("after restoring first, b1 = %v, want First", got)
	}

	// Default: latest snapshot.
	res = doRequest(t, srv, http.MethodPost, "/api/restore", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("restore latest: status %d body %s", res.status, res.body)
	}
	if got := decodeMap(t, res.body)["snapshot"]; got != second {
		t.Errorf("latest snapshot = %v, want %s", got, second)
	}
	if got := findRecord(pull(t, srv, user, 1, "books")["books"].Created, "b1"); got == nil || got["title"] != "Second" {
		t.Errorf("after restoring latest, b1 = %v, want Second", got)
	}

	// Malformed name and unknown-but-well-formed name.
	res = doRequest(t, srv, http.MethodPost, "/api/restore?snapshot=not-a-snapshot", nil, backupHeaders())
	if res.status != http.StatusBadRequest {
		t.Errorf("malformed snapshot: status = %d, want 400", res.status)
	}
	res = doRequest(t, srv, http.MethodPost, "/api/restore?snapshot=2020-01-01T00:00:00Z", nil, backupHeaders())
	if res.status != http.StatusNotFound {
		t.Errorf("missing snapshot: status = %d, want 404", res.status)
	}
}

func TestRestoreWithoutSnapshots(t *testing.T) {
	srv, _ := newBackupServer(t, Options{})

	res := doRequest(t, srv, http.MethodPost, "/api/restore", nil, backupHeaders())
	if res.status != http.StatusNotFound {
		t.Errorf("restore with no snapshots: status = %d, want 404", res.status)
	}
}

func numberInt(t *testing.T, m map[string]any, key string) int64 {
	t.Helper()

	n, err := number(t, m, key).Int64()
	if err != nil {
		t.Fatalf("key %q = %v, want an integer", key, m[key])
	}
	return n
}

func TestBackupFirebaseFailures(t *testing.T) {
	now := time.Date(2026, 11, 19, 12, 0, 0, 0, time.UTC)
	srv, fb := newBackupServer(t, Options{BackupKeep: 1, now: func() time.Time { return now }})

	res := doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("seed backup: status %d body %s", res.status, res.body)
	}

	fb.failPut = true
	res = doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusBadGateway {
		t.Errorf("backup with failed write: status = %d, want 502", res.status)
	}
	fb.failPut = false

	fb.failList = true
	res = doRequest(t, srv, http.MethodGet, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusBadGateway {
		t.Errorf("list with failed read: status = %d, want 502", res.status)
	}
	res = doRequest(t, srv, http.MethodPost, "/api/restore", nil, backupHeaders())
	if res.status != http.StatusBadGateway {
		t.Errorf("restore with failed list: status = %d, want 502", res.status)
	}
	fb.failList = false

	fb.failGet = true
	res = doRequest(t, srv, http.MethodPost, "/api/restore", nil, backupHeaders())
	if res.status != http.StatusBadGateway {
		t.Errorf("restore with failed read: status = %d, want 502", res.status)
	}
	fb.failGet = false

	// Pruning is best-effort: a failing DELETE must not fail the backup.
	fb.failDelete = true
	now = now.Add(time.Hour)
	res = doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Errorf("backup with failed prune: status = %d, want 200", res.status)
	}
	if names := fb.snapshotNames(); len(names) != 2 {
		t.Errorf("snapshots = %v, want both kept when delete fails", names)
	}
}

func TestRouterRejectsMalformedBackupCredentials(t *testing.T) {
	_, err := Router(testStore(t), Options{
		BackupToken:         "x",
		FirebaseDBURL:       "https://bookly.example.firebaseio.com",
		FirebaseCredentials: "%%%not-base64%%%",
	})
	if err == nil {
		t.Fatal("want startup error for malformed credentials")
	}
}

func TestRestoreRejectsMalformedSnapshot(t *testing.T) {
	srv, fb := newBackupServer(t, Options{})

	res := doRequest(t, srv, http.MethodPost, "/api/backup", nil, backupHeaders())
	if res.status != http.StatusOK {
		t.Fatalf("backup: status %d body %s", res.status, res.body)
	}
	name := decodeMap(t, res.body)["snapshot"].(string)

	fb.mu.Lock()
	fb.data["backups/"+name] = "{not json"
	fb.mu.Unlock()

	res = doRequest(t, srv, http.MethodPost, "/api/restore", nil, backupHeaders())
	if res.status != http.StatusBadRequest {
		t.Errorf("restore of malformed snapshot: status = %d, want 400", res.status)
	}
}
