package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"bookly-server/internal/api"
	"bookly-server/internal/store"
)

func main() {
	databaseURL := getenv("DATABASE_URL", "postgres://bookly:bookly@localhost:5432/bookly?sslmode=disable")
	port := getenv("PORT", "8080")

	ctx := context.Background()

	st, err := connectWithRetry(ctx, databaseURL, 30*time.Second)
	if err != nil {
		log.Fatalf("connect to database: %v", err)
	}
	defer st.Close()

	if err := st.Migrate(ctx); err != nil {
		log.Fatalf("migrate: %v", err)
	}

	handler, err := api.Router(st, api.Options{
		ImportToken:         os.Getenv("IMPORT_TOKEN"),
		BackupToken:         os.Getenv("BACKUP_TOKEN"),
		FirebaseDBURL:       os.Getenv("FIREBASE_DB_URL"),
		FirebaseCredentials: os.Getenv("FIREBASE_CREDENTIALS"),
		BackupKeep:          backupKeep(),
		LLHost:              os.Getenv("LL_HOST"),
		LLUA:                os.Getenv("LL_UA"),
	})
	if err != nil {
		log.Fatalf("router: %v", err)
	}

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
	}

	log.Printf("syncer listening on :%s", port)
	if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatalf("serve: %v", err)
	}
}

// connectWithRetry waits for Postgres to become available (docker compose
// starts the app right after the db healthcheck, but retries cost nothing).
func connectWithRetry(ctx context.Context, url string, timeout time.Duration) (*store.Store, error) {
	deadline := time.Now().Add(timeout)

	for {
		st, err := store.New(ctx, url)
		if err == nil {
			return st, nil
		}
		if time.Now().After(deadline) {
			return nil, err
		}
		log.Printf("waiting for database: %v", err)
		time.Sleep(2 * time.Second)
	}
}

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

// backupKeep reads BACKUP_KEEP: unset, invalid or negative means the default
// 7; an explicit 0 means keep every snapshot.
func backupKeep() int {
	const defaultKeep = 7

	raw := os.Getenv("BACKUP_KEEP")
	if raw == "" {
		return defaultKeep
	}

	n, err := strconv.Atoi(raw)
	if err != nil || n < 0 {
		return defaultKeep
	}
	return n
}
