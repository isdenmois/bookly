// Package store holds all Postgres access for the syncer. The queries
// replicate Firebase RTDB semantics that dist/api relied on: multi-path
// updates replace whole nodes, .update() merges top-level fields, and
// deleting a record keeps a tombstone ({u: N} with no `c`).
package store

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Record is one synced row. C == nil (or 0, like JS falsiness in the
// original code) marks a tombstone.
type Record struct {
	ID   string
	Data []byte // raw jsonb object with user fields only (no id/c/u)
	C    *int64
	U    int64
}

// PushRow is one cleaned record from a push payload.
type PushRow struct {
	ID   string
	Data []byte
}

// TablePush is the writable part of a push payload for a single table.
type TablePush struct {
	Table   string
	Created []PushRow // full replace, c = u = stamped
	Updated []PushRow // field merge, only u refreshed
	Deleted []string  // tombstones
}

// ImportRecord is one record from an RTDB backup, imported verbatim.
type ImportRecord struct {
	Table string
	ID    string
	Data  []byte
	C     *int64
	U     int64
}

// ImportUser is one top-level key of an RTDB backup export.
type ImportUser struct {
	UserID   string
	Settings []byte // nil when the backup has no settings child
	Records  []ImportRecord
}

type Store struct {
	pool *pgxpool.Pool
}

func New(ctx context.Context, databaseURL string) (*Store, error) {
	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		return nil, fmt.Errorf("create pool: %w", err)
	}
	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("ping: %w", err)
	}
	return &Store{pool: pool}, nil
}

func (s *Store) Close() {
	s.pool.Close()
}

// UserExists mirrors the RTDB isUserExist check: a user exists when anything
// at all lives under its path — settings or any record.
func (s *Store) UserExists(ctx context.Context, userID string) (bool, error) {
	const q = `
		SELECT EXISTS(SELECT 1 FROM users WHERE user_id = $1)
		    OR EXISTS(SELECT 1 FROM records WHERE user_id = $1)`

	var exists bool
	if err := s.pool.QueryRow(ctx, q, userID).Scan(&exists); err != nil {
		return false, fmt.Errorf("user exists: %w", err)
	}
	return exists, nil
}

// Pull returns every record of the table with u >= cursor (inclusive, like
// RTDB orderByChild('u').startAt(cursor)).
func (s *Store) Pull(ctx context.Context, userID, table string, cursor int64) ([]Record, error) {
	const q = `
		SELECT record_id, data, c, u
		FROM records
		WHERE user_id = $1 AND table_name = $2 AND u >= $3`

	rows, err := s.pool.Query(ctx, q, userID, table, cursor)
	if err != nil {
		return nil, fmt.Errorf("pull %s: %w", table, err)
	}
	defer rows.Close()

	var records []Record
	for rows.Next() {
		var rec Record
		if err := rows.Scan(&rec.ID, &rec.Data, &rec.C, &rec.U); err != nil {
			return nil, fmt.Errorf("scan %s: %w", table, err)
		}
		records = append(records, rec)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("pull %s: %w", table, err)
	}
	return records, nil
}

const (
	// upsertReplace: created records overwrite the whole node (RTDB
	// multi-path update semantics) and stamp both c and u.
	upsertReplace = `
		INSERT INTO records (user_id, table_name, record_id, data, c, u)
		VALUES ($1, $2, $3, $4, $5, $6)
		ON CONFLICT (user_id, table_name, record_id)
		DO UPDATE SET data = excluded.data, c = excluded.c, u = excluded.u`

	// mergeInsert/mergeUpdate: updated records field-merge into whatever is
	// stored (RTDB .update() semantics); c is left untouched, missing rows
	// start empty (and stay tombstone-like, exactly like RTDB). A null value
	// in the merge deletes the stored key, so the merge payload keeps nulls
	// and both statements strip null-keyed entries — jsonb || alone cannot
	// remove keys, hence the `- ARRAY(...)` term.
	mergeInsert = `
		INSERT INTO records (user_id, table_name, record_id, data, c, u)
		VALUES ($1, $2, $3,
		        $4 - ARRAY(SELECT key FROM jsonb_each($4) WHERE value = 'null'::jsonb),
		        NULL, $5)
		ON CONFLICT (user_id, table_name, record_id) DO NOTHING`

	mergeUpdate = `
		UPDATE records
		SET data = (data || $4) - ARRAY(SELECT key FROM jsonb_each($4) WHERE value = 'null'::jsonb),
		    u = $5
		WHERE user_id = $1 AND table_name = $2 AND record_id = $3`

	// upsertTombstone: deleted records collapse to {u: N} with no c.
	upsertTombstone = `
		INSERT INTO records (user_id, table_name, record_id, data, c, u)
		VALUES ($1, $2, $3, '{}'::jsonb, NULL, $4)
		ON CONFLICT (user_id, table_name, record_id)
		DO UPDATE SET data = '{}'::jsonb, c = NULL, u = excluded.u`
)

// ApplyPush writes a whole push payload in one transaction. It intentionally
// performs no user-existence check: RTDB auto-created paths on write and the
// Vercel functions relied on that.
func (s *Store) ApplyPush(ctx context.Context, userID string, stamped int64, tables []TablePush) error {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin push: %w", err)
	}
	defer tx.Rollback(ctx)

	batch := &pgx.Batch{}
	for _, t := range tables {
		for _, row := range t.Created {
			batch.Queue(upsertReplace, userID, t.Table, row.ID, row.Data, stamped, stamped)
		}
		for _, row := range t.Updated {
			batch.Queue(mergeInsert, userID, t.Table, row.ID, row.Data, stamped)
			batch.Queue(mergeUpdate, userID, t.Table, row.ID, row.Data, stamped)
		}
		for _, id := range t.Deleted {
			batch.Queue(upsertTombstone, userID, t.Table, id, stamped)
		}
	}

	if batch.Len() > 0 {
		results := tx.SendBatch(ctx, batch)
		if err := results.Close(); err != nil {
			return fmt.Errorf("apply push: %w", err)
		}
	}

	return tx.Commit(ctx)
}

// removeDeletedTables is the fixed table list from dist/api/remove-deleted.
var removeDeletedTables = []string{"book_authors", "books", "reviews"}

// RemoveDeleted purges tombstones (c IS NULL) from the fixed table list and
// returns how many rows were deleted.
func (s *Store) RemoveDeleted(ctx context.Context, userID string) (int64, error) {
	const q = `
		WITH deleted AS (
			DELETE FROM records
			WHERE user_id = $1 AND table_name = ANY($2) AND c IS NULL
			RETURNING 1
		)
		SELECT count(*) FROM deleted`

	var n int64
	if err := s.pool.QueryRow(ctx, q, userID, removeDeletedTables).Scan(&n); err != nil {
		return 0, fmt.Errorf("remove deleted: %w", err)
	}
	return n, nil
}

// GetSettings returns the stored settings JSON; found is false when the user
// row does not exist (RTDB REST answers `null` in that case).
func (s *Store) GetSettings(ctx context.Context, userID string) (settings []byte, found bool, err error) {
	const q = `SELECT settings FROM users WHERE user_id = $1`

	if err := s.pool.QueryRow(ctx, q, userID).Scan(&settings); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, false, nil
		}
		return nil, false, fmt.Errorf("get settings: %w", err)
	}
	return settings, true, nil
}

// PutSettings replaces the settings node and creates the user row when
// missing — this is the implicit user bootstrap path from RTDB times.
func (s *Store) PutSettings(ctx context.Context, userID string, settings []byte) ([]byte, error) {
	const q = `
		INSERT INTO users (user_id, settings)
		VALUES ($1, $2)
		ON CONFLICT (user_id) DO UPDATE SET settings = excluded.settings
		RETURNING settings`

	var stored []byte
	if err := s.pool.QueryRow(ctx, q, userID, settings).Scan(&stored); err != nil {
		return nil, fmt.Errorf("put settings: %w", err)
	}
	return stored, nil
}

// Import upserts an RTDB backup: row-level upsert with backup-wins, set-level
// merge (rows absent from the backup survive). Returns the number of users
// and records written.
func (s *Store) Import(ctx context.Context, users []ImportUser) (userCount, recordCount int, err error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return 0, 0, fmt.Errorf("begin import: %w", err)
	}
	defer tx.Rollback(ctx)

	const upsertUser = `
		INSERT INTO users (user_id, settings)
		VALUES ($1, $2)
		ON CONFLICT (user_id) DO UPDATE SET settings = excluded.settings`
	const upsertRecord = `
		INSERT INTO records (user_id, table_name, record_id, data, c, u)
		VALUES ($1, $2, $3, $4, $5, $6)
		ON CONFLICT (user_id, table_name, record_id)
		DO UPDATE SET data = excluded.data, c = excluded.c, u = excluded.u`

	batch := &pgx.Batch{}
	for _, user := range users {
		if settings := user.Settings; settings != nil {
			batch.Queue(upsertUser, user.UserID, settings)
		}
		for _, rec := range user.Records {
			batch.Queue(upsertRecord, user.UserID, rec.Table, rec.ID, rec.Data, rec.C, rec.U)
		}
	}

	if batch.Len() > 0 {
		results := tx.SendBatch(ctx, batch)
		if err := results.Close(); err != nil {
			return 0, 0, fmt.Errorf("apply import: %w", err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return 0, 0, fmt.Errorf("commit import: %w", err)
	}

	records := 0
	for _, user := range users {
		records += len(user.Records)
	}
	return len(users), records, nil
}
