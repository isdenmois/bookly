package api

import (
	"context"
	"crypto/subtle"
	"fmt"
	"log"
	"net/http"
	"sort"
	"strings"
	"time"

	"bookly-server/internal/firebase"
)

const backupRoot = "backups"

// backupService is nil when the deployment has no backup configuration; the
// handlers then answer 503 instead of pretending the feature exists.
type backupService struct {
	client *firebase.Client
	token  string
	keep   int
	now    func() time.Time
}

// newBackupService enables backups only when the token, database URL and
// credentials are all present. A malformed configuration that is present is a
// startup error, not a silent 503.
func newBackupService(opts Options) (*backupService, error) {
	var missing []string
	if opts.BackupToken == "" {
		missing = append(missing, "BACKUP_TOKEN")
	}
	if opts.FirebaseDBURL == "" {
		missing = append(missing, "FIREBASE_DB_URL")
	}
	if opts.FirebaseCredentials == "" {
		missing = append(missing, "FIREBASE_CREDENTIALS")
	}
	if len(missing) > 0 {
		log.Printf("backup: disabled (missing %s); /api/backup answers 503", strings.Join(missing, ", "))
		return nil, nil
	}

	client := opts.firebaseClient
	if client == nil {
		c, err := firebase.NewClient(opts.FirebaseDBURL, opts.FirebaseCredentials, nil)
		if err != nil {
			return nil, fmt.Errorf("firebase client: %w", err)
		}
		client = c
	}

	now := opts.now
	if now == nil {
		now = time.Now
	}

	log.Printf("backup: enabled (db=%s, keep=%d)", opts.FirebaseDBURL, opts.BackupKeep)
	return &backupService{client: client, token: opts.BackupToken, keep: opts.BackupKeep, now: now}, nil
}

// authorizeBackup writes 503 when backups are not configured and 401 when the
// X-Backup-Token header does not match.
func (a *API) authorizeBackup(w http.ResponseWriter, r *http.Request, svc *backupService) bool {
	if svc == nil {
		writeJSON(w, http.StatusServiceUnavailable, map[string]string{"message": "backup not configured"})
		return false
	}

	token := r.Header.Get("X-Backup-Token")
	if subtle.ConstantTimeCompare([]byte(token), []byte(svc.token)) != 1 {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"message": "Invalid backup token"})
		return false
	}

	return true
}

// CreateBackup handles POST /api/backup: dump the database, write it to
// Firebase as a timestamped snapshot, then prune old snapshots best-effort.
func (a *API) CreateBackup(w http.ResponseWriter, r *http.Request) {
	svc := a.backup
	if !a.authorizeBackup(w, r, svc) {
		return
	}

	ctx := r.Context()
	snapshot, err := a.store.Export(ctx)
	if err != nil {
		httpError(w, r, err)
		return
	}

	name := snapshotName(svc.now())
	if err := svc.client.Put(ctx, backupRoot+"/"+name, snapshot.JSON); err != nil {
		log.Printf("backup %s: %v", name, err)
		writeJSON(w, http.StatusBadGateway, map[string]string{"message": "Firebase write failed"})
		return
	}

	svc.prune(ctx)

	writeJSON(w, http.StatusOK, map[string]any{
		"ok":       true,
		"snapshot": name,
		"users":    snapshot.Users,
		"records":  snapshot.Records,
		"bytes":    len(snapshot.JSON),
	})
}

// ListBackups handles GET /api/backup: snapshot names, newest first.
func (a *API) ListBackups(w http.ResponseWriter, r *http.Request) {
	svc := a.backup
	if !a.authorizeBackup(w, r, svc) {
		return
	}

	names, err := svc.snapshots(r.Context())
	if err != nil {
		log.Printf("list backups: %v", err)
		writeJSON(w, http.StatusBadGateway, map[string]string{"message": "Firebase read failed"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "snapshots": names})
}

// Restore handles POST /api/restore[?snapshot=…]: fetch a snapshot from
// Firebase and merge it in with the same semantics as /api/import. Without a
// name it restores the newest snapshot.
func (a *API) Restore(w http.ResponseWriter, r *http.Request) {
	svc := a.backup
	if !a.authorizeBackup(w, r, svc) {
		return
	}

	ctx := r.Context()
	name := r.URL.Query().Get("snapshot")

	if name == "" {
		names, err := svc.snapshots(ctx)
		if err != nil {
			log.Printf("restore: list backups: %v", err)
			writeJSON(w, http.StatusBadGateway, map[string]string{"message": "Firebase read failed"})
			return
		}
		if len(names) == 0 {
			writeJSON(w, http.StatusNotFound, map[string]string{"message": "No backups found"})
			return
		}
		name = names[0]
	} else if !isSnapshotName(name) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"message": "Invalid snapshot name"})
		return
	}

	body, found, err := svc.client.Get(ctx, backupRoot+"/"+name)
	if err != nil {
		log.Printf("restore %s: %v", name, err)
		writeJSON(w, http.StatusBadGateway, map[string]string{"message": "Firebase read failed"})
		return
	}
	if !found {
		writeJSON(w, http.StatusNotFound, map[string]string{"message": "Snapshot not found"})
		return
	}

	users, records, err := a.importBackup(ctx, body)
	if err != nil {
		httpError(w, r, err)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"ok":       true,
		"snapshot": name,
		"users":    users,
		"records":  records,
	})
}

// snapshots lists valid snapshot names, newest first. Stray nodes under
// /backups are ignored so retention never deletes something it does not own.
func (b *backupService) snapshots(ctx context.Context) ([]string, error) {
	names, err := b.client.List(ctx, backupRoot)
	if err != nil {
		return nil, err
	}

	valid := make([]string, 0, len(names))
	for _, name := range names {
		if isSnapshotName(name) {
			valid = append(valid, name)
		}
	}
	sort.Sort(sort.Reverse(sort.StringSlice(valid)))
	return valid, nil
}

// prune best-effort deletes snapshots beyond keep. A failure is logged and
// never fails the backup that just succeeded.
func (b *backupService) prune(ctx context.Context) {
	if b.keep <= 0 {
		return
	}

	names, err := b.snapshots(ctx)
	if err != nil {
		log.Printf("backup prune: %v", err)
		return
	}
	if len(names) <= b.keep {
		return
	}

	for _, name := range names[b.keep:] {
		if err := b.client.Delete(ctx, backupRoot+"/"+name); err != nil {
			log.Printf("backup prune %s: %v", name, err)
		}
	}
}

// snapshotName is the Firebase key for a backup. Second precision is enough
// for a cron-driven backup and contains no character Firebase forbids.
func snapshotName(now time.Time) string {
	return now.UTC().Truncate(time.Second).Format(time.RFC3339)
}

// isSnapshotName accepts exactly the format snapshotName produces.
func isSnapshotName(name string) bool {
	ts, err := time.Parse(time.RFC3339, name)
	return err == nil && ts.UTC().Format(time.RFC3339) == name
}
