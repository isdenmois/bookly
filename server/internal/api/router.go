// Package api implements the syncer HTTP contract, wire-compatible with the
// Vercel functions in dist/api (which it replaces) plus the Firebase RTDB
// REST endpoints the app used for settings.
package api

import (
	"fmt"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"

	"bookly-server/internal/firebase"
	"bookly-server/internal/store"
)

type Options struct {
	// ImportToken, when set, guards POST /api/import (X-Import-Token header).
	ImportToken string
	// LLHost/LLUA configure the legacy /api/livelib/* proxy; empty LLHost
	// disables it.
	LLHost string
	LLUA   string

	// BackupToken, FirebaseDBURL and FirebaseCredentials (base64 service
	// account JSON) enable POST/GET /api/backup and POST /api/restore. When
	// any is empty the endpoints answer 503.
	BackupToken         string
	FirebaseDBURL       string
	FirebaseCredentials string
	// BackupKeep is how many snapshots to retain after a backup. 0 keeps all.
	BackupKeep int

	// firebaseClient and now are test seams; production builds them from the
	// fields above.
	firebaseClient *firebase.Client
	now            func() time.Time
}

// Router assembles the full HTTP surface:
//
//	GET  /api/sync/{userId}          delta pull
//	POST /api/sync/{userId}          push changes
//	POST /api/remove-deleted/{userId} tombstone purge
//	POST /api/import                 RTDB backup import (guarded)
//	POST /api/backup                 dump to Firebase (guarded)
//	GET  /api/backup                 list Firebase snapshots (guarded)
//	POST /api/restore                merge a Firebase snapshot (guarded)
//	ANY  /api/livelib/*              LiveLib reverse proxy
//	GET  /{userId}/settings.json     RTDB REST emulation
//	PUT  /{userId}/settings.json     RTDB REST emulation
func Router(s *store.Store, opts Options) (http.Handler, error) {
	backup, err := newBackupService(opts)
	if err != nil {
		return nil, fmt.Errorf("backup: %w", err)
	}

	a := New(s, opts.ImportToken, backup)

	var livelib http.Handler
	if opts.LLHost != "" {
		proxy, err := NewLivelibProxy(opts.LLHost, opts.LLUA)
		if err != nil {
			return nil, fmt.Errorf("livelib proxy: %w", err)
		}
		livelib = proxy
	}

	r := chi.NewRouter()
	r.Use(CORS)

	r.Route("/api", func(r chi.Router) {
		r.Get("/sync/{userId}", a.Pull)
		r.Post("/sync/{userId}", a.Push)
		r.Post("/remove-deleted/{userId}", a.RemoveDeleted)
		r.Post("/import", a.Import)
		r.Get("/backup", a.ListBackups)
		r.Post("/backup", a.CreateBackup)
		r.Post("/restore", a.Restore)

		if livelib != nil {
			r.Handle("/livelib/*", livelib)
		}
	})

	// Firebase RTDB REST emulation for settings (also the user bootstrap:
	// PUT creates the user, which unblocks the first sync pull).
	r.Get("/{userId}/settings.json", a.GetSettings)
	r.Put("/{userId}/settings.json", a.PutSettings)

	return r, nil
}
