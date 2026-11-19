// Package firebase is a minimal Realtime Database REST client used to store
// and fetch whole-database backups. It authenticates with a service account
// (minted OAuth token, refreshed automatically) and talks the plain RTDB REST
// protocol, so no Firebase SDK is needed.
package firebase

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
)

// scopes are what firebase-admin requests for RTDB access.
var scopes = []string{
	"https://www.googleapis.com/auth/firebase.database",
	"https://www.googleapis.com/auth/userinfo.email",
}

const (
	// defaultTimeout bounds a whole backup upload/download. Backups are
	// whole-database dumps, so this is deliberately generous.
	defaultTimeout = 60 * time.Second
	// errorBodyLimit keeps upstream error bodies out of the way while still
	// saying what Firebase complained about.
	errorBodyLimit = 512
)

// Client writes and reads JSON nodes under a Realtime Database root.
type Client struct {
	base   *url.URL
	tokens oauth2.TokenSource
	http   *http.Client
}

// NewClient builds a client from a base database URL (for example
// https://bookly-backup.firebaseio.com) and a base64-encoded service account
// JSON document. Base64 keeps the inline env var free of PEM newline escaping.
func NewClient(dbURL, credentialsBase64 string, hc *http.Client) (*Client, error) {
	raw, err := base64.StdEncoding.DecodeString(strings.TrimSpace(credentialsBase64))
	if err != nil {
		return nil, fmt.Errorf("decode credentials: %w", err)
	}

	creds, err := google.CredentialsFromJSON(context.Background(), raw, scopes...)
	if err != nil {
		return nil, fmt.Errorf("parse credentials: %w", err)
	}

	return NewClientWithTokenSource(dbURL, creds.TokenSource, hc)
}

// NewClientWithTokenSource is the seam for tests and for callers that already
// hold an OAuth token source.
func NewClientWithTokenSource(dbURL string, tokens oauth2.TokenSource, hc *http.Client) (*Client, error) {
	base, err := url.Parse(strings.TrimSpace(dbURL))
	if err != nil || base.Host == "" || (base.Scheme != "http" && base.Scheme != "https") {
		return nil, fmt.Errorf("invalid firebase database url %q", dbURL)
	}
	base.Path = strings.TrimRight(base.Path, "/")
	if tokens == nil {
		return nil, errors.New("firebase: nil token source")
	}
	if hc == nil {
		hc = &http.Client{Timeout: defaultTimeout}
	}

	return &Client{base: base, tokens: tokens, http: hc}, nil
}

// Put replaces the JSON node at path. print=silent stops Firebase echoing the
// whole dump back to us.
func (c *Client) Put(ctx context.Context, path string, body []byte) error {
	query := url.Values{"print": {"silent"}}
	_, err := c.do(ctx, http.MethodPut, path, query, body)
	return err
}

// Get reads the JSON node at path. found is false when Firebase answers null
// (a missing node), which is a 200 response in the RTDB REST API.
func (c *Client) Get(ctx context.Context, path string) (body []byte, found bool, err error) {
	body, err = c.do(ctx, http.MethodGet, path, nil, nil)
	if err != nil {
		return nil, false, err
	}
	if isNull(body) {
		return nil, false, nil
	}
	return body, true, nil
}

// List returns the immediate child keys of path via a shallow read.
func (c *Client) List(ctx context.Context, path string) ([]string, error) {
	body, err := c.do(ctx, http.MethodGet, path, url.Values{"shallow": {"true"}}, nil)
	if err != nil {
		return nil, err
	}
	if isNull(body) {
		return nil, nil
	}

	var children map[string]json.RawMessage
	if err := json.Unmarshal(body, &children); err != nil {
		return nil, fmt.Errorf("decode shallow read: %w", err)
	}

	names := make([]string, 0, len(children))
	for name, value := range children {
		if !isNull(value) {
			names = append(names, name)
		}
	}
	return names, nil
}

// Delete removes the node at path.
func (c *Client) Delete(ctx context.Context, path string) error {
	_, err := c.do(ctx, http.MethodDelete, path, nil, nil)
	return err
}

func (c *Client) do(ctx context.Context, method, path string, query url.Values, body []byte) ([]byte, error) {
	token, err := c.tokens.Token()
	if err != nil {
		return nil, fmt.Errorf("firebase token: %w", err)
	}

	if query == nil {
		query = url.Values{}
	}
	query.Set("access_token", token.AccessToken)

	var reader io.Reader
	if body != nil {
		reader = bytes.NewReader(body)
	}

	req, err := http.NewRequestWithContext(ctx, method, c.urlFor(path, query), reader)
	if err != nil {
		return nil, fmt.Errorf("firebase %s %s: %w", method, path, err)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}

	resp, err := c.http.Do(req)
	if err != nil {
		return nil, fmt.Errorf("firebase %s %s: %w", method, path, err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("firebase %s %s: read response: %w", method, path, err)
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("firebase %s %s: status %d: %s",
			method, path, resp.StatusCode, truncate(respBody, errorBodyLimit))
	}

	return respBody, nil
}

// urlFor appends path.json to the database root, preserving the key's colons
// (RFC3339 snapshot names) while letting net/url escape what needs it.
func (c *Client) urlFor(path string, query url.Values) string {
	u := *c.base
	u.Path = strings.TrimSuffix(u.Path, "/") + "/" + strings.TrimPrefix(path, "/") + ".json"
	u.RawQuery = query.Encode()
	return u.String()
}

func isNull(raw []byte) bool {
	trimmed := bytes.TrimSpace(raw)
	return len(trimmed) == 0 || bytes.Equal(trimmed, []byte("null"))
}

func truncate(data []byte, limit int) string {
	if len(data) > limit {
		return string(data[:limit]) + "…"
	}
	return string(data)
}
