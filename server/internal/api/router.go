// Package api implements the syncer HTTP contract, wire-compatible with the
// Vercel functions in dist/api (which it replaces) plus the Firebase RTDB
// REST endpoints the app used for settings.
package api

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"bookly-server/internal/store"
)

type Options struct {
	// ImportToken, when set, guards POST /api/import (X-Import-Token header).
	ImportToken string
	// LLHost/LLUA configure the legacy /api/livelib/* proxy; empty LLHost
	// disables it.
	LLHost string
	LLUA   string
}

// Router assembles the full HTTP surface:
//
//	GET  /api/sync/{userId}          delta pull
//	POST /api/sync/{userId}          push changes
//	POST /api/remove-deleted/{userId} tombstone purge
//	POST /api/import                 RTDB backup import (guarded)
//	ANY  /api/livelib/*              LiveLib reverse proxy
//	GET  /{userId}/settings.json     RTDB REST emulation
//	PUT  /{userId}/settings.json     RTDB REST emulation
func Router(s *store.Store, opts Options) (http.Handler, error) {
	a := New(s, opts.ImportToken)

	r := chi.NewRouter()
	r.Use(CORS)

	r.Route("/api", func(r chi.Router) {
		r.Get("/sync/{userId}", a.Pull)
		r.Post("/sync/{userId}", a.Push)
		r.Post("/remove-deleted/{userId}", a.RemoveDeleted)
		r.Post("/import", a.Import)

		if opts.LLHost != "" {
			proxy, err := NewLivelibProxy(opts.LLHost, opts.LLUA)
			if err != nil {
				return
			}
			r.Handle("/livelib/*", proxy)
		}
	})

	// Firebase RTDB REST emulation for settings (also the user bootstrap:
	// PUT creates the user, which unblocks the first sync pull).
	r.Get("/{userId}/settings.json", a.GetSettings)
	r.Put("/{userId}/settings.json", a.PutSettings)

	return r, nil
}
