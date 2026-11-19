package firebase

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"golang.org/x/oauth2"
)

// fakeDB emulates the RTDB REST surface the client uses: PUT (silent), GET,
// GET ?shallow=true and DELETE, all requiring the test access token.
type fakeDB struct {
	mu      sync.Mutex
	data    map[string]string
	queries []string
	fail    bool
}

func newFakeDB(t *testing.T) (*fakeDB, *httptest.Server) {
	t.Helper()

	db := &fakeDB{data: map[string]string{}}
	srv := httptest.NewServer(db)
	t.Cleanup(srv.Close)
	return db, srv
}

func (f *fakeDB) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()

	f.queries = append(f.queries, r.URL.RawQuery)

	if f.fail {
		http.Error(w, `{"error":"boom"}`, http.StatusInternalServerError)
		return
	}
	if r.URL.Query().Get("access_token") != "test-token" {
		http.Error(w, `{"error":"Unauthorized request."}`, http.StatusUnauthorized)
		return
	}

	path := strings.TrimSuffix(strings.TrimPrefix(r.URL.Path, "/"), ".json")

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
		if r.URL.Query().Get("shallow") == "true" {
			children := map[string]bool{}
			for key := range f.data {
				rest, ok := strings.CutPrefix(key, path+"/")
				if !ok {
					continue
				}
				child, _, _ := strings.Cut(rest, "/")
				children[child] = true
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

func newTestClient(t *testing.T, dbURL string) *Client {
	t.Helper()

	client, err := NewClientWithTokenSource(
		dbURL,
		oauth2.StaticTokenSource(&oauth2.Token{AccessToken: "test-token"}),
		nil,
	)
	if err != nil {
		t.Fatalf("new client: %v", err)
	}
	return client
}

func TestClientPutGetListDelete(t *testing.T) {
	db, srv := newFakeDB(t)
	client := newTestClient(t, srv.URL)
	ctx := context.Background()

	const name = "2026-11-19T12:00:00Z"
	payload := []byte(`{"user":{"books":{"b1":{"title":"X","c":1,"u":2}}}}`)

	if err := client.Put(ctx, "backups/"+name, payload); err != nil {
		t.Fatalf("put: %v", err)
	}

	body, found, err := client.Get(ctx, "backups/"+name)
	if err != nil {
		t.Fatalf("get: %v", err)
	}
	if !found {
		t.Fatal("get: snapshot not found")
	}
	if string(body) != string(payload) {
		t.Errorf("get body = %s, want %s", body, payload)
	}

	names, err := client.List(ctx, "backups")
	if err != nil {
		t.Fatalf("list: %v", err)
	}
	if len(names) != 1 || names[0] != name {
		t.Errorf("list = %v, want [%s]", names, name)
	}

	silent, shallow := false, false
	for _, q := range db.queries {
		if strings.Contains(q, "print=silent") {
			silent = true
		}
		if strings.Contains(q, "shallow=true") {
			shallow = true
		}
	}
	if !silent {
		t.Error("put did not ask Firebase to stay silent (print=silent)")
	}
	if !shallow {
		t.Error("list did not use a shallow read")
	}

	if err := client.Delete(ctx, "backups/"+name); err != nil {
		t.Fatalf("delete: %v", err)
	}
	_, found, err = client.Get(ctx, "backups/"+name)
	if err != nil {
		t.Fatalf("get after delete: %v", err)
	}
	if found {
		t.Error("snapshot still present after delete")
	}
}

func TestClientSurfacesFirebaseErrors(t *testing.T) {
	db, srv := newFakeDB(t)
	client := newTestClient(t, srv.URL)

	db.fail = true
	err := client.Put(context.Background(), "backups/x", []byte(`{}`))
	if err == nil {
		t.Fatal("put: want error on Firebase 500")
	}
	if !strings.Contains(err.Error(), "500") {
		t.Errorf("error = %v, want status 500 in message", err)
	}
}

func TestNewClientRejectsBadConfig(t *testing.T) {
	tokenSource := oauth2.StaticTokenSource(&oauth2.Token{AccessToken: "test-token"})

	if _, err := NewClientWithTokenSource("ftp://db", tokenSource, nil); err == nil {
		t.Error("want error for non-http database url")
	}

	badBase64 := "not base64!!"
	if _, err := NewClient("https://db.firebaseio.com", badBase64, nil); err == nil {
		t.Error("want error for invalid base64 credentials")
	}

	badJSON := base64.StdEncoding.EncodeToString([]byte("{"))
	if _, err := NewClient("https://db.firebaseio.com", badJSON, nil); err == nil {
		t.Error("want error for unparsable credentials JSON")
	}
}

func TestClientTruncatesLongErrorBodies(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, strings.Repeat("x", errorBodyLimit+100), http.StatusInternalServerError)
	}))
	t.Cleanup(srv.Close)

	client := newTestClient(t, srv.URL)
	err := client.Put(context.Background(), "backups/x", []byte(`{}`))
	if err == nil {
		t.Fatal("want error")
	}
	if !strings.Contains(err.Error(), "…") {
		t.Errorf("error = %v, want a truncated body marker", err)
	}
	if len(err.Error()) > errorBodyLimit+100 {
		t.Errorf("error length = %d, want it bounded", len(err.Error()))
	}
}
