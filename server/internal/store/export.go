package store

import (
	"context"
	"encoding/json"
	"fmt"
	"strconv"

	"github.com/jackc/pgx/v5"
)

// Snapshot is a whole-database export in RTDB export shape:
// {userId: {settings: {...}, <table>: {recordId: {…fields, c?, u}}}}.
type Snapshot struct {
	JSON    []byte
	Users   int
	Records int
}

// exportUser accumulates one user node while the snapshot is being read.
type exportUser struct {
	settings json.RawMessage
	tables   map[string]map[string]json.RawMessage
}

// Export dumps every user and record in a single repeatable-read transaction,
// so concurrent pushes cannot tear the backup. Tombstones keep their RTDB
// shape (u only, no c) and settings are included verbatim.
func (s *Store) Export(ctx context.Context) (Snapshot, error) {
	tx, err := s.pool.BeginTx(ctx, pgx.TxOptions{
		IsoLevel:   pgx.RepeatableRead,
		AccessMode: pgx.ReadOnly,
	})
	if err != nil {
		return Snapshot{}, fmt.Errorf("begin export: %w", err)
	}
	defer tx.Rollback(ctx)

	users := map[string]*exportUser{}
	userNode := func(userID string) *exportUser {
		user := users[userID]
		if user == nil {
			user = &exportUser{}
			users[userID] = user
		}
		return user
	}

	settingsRows, err := tx.Query(ctx, `SELECT user_id, settings FROM users`)
	if err != nil {
		return Snapshot{}, fmt.Errorf("export users: %w", err)
	}
	for settingsRows.Next() {
		var userID string
		var settings []byte
		if err := settingsRows.Scan(&userID, &settings); err != nil {
			settingsRows.Close()
			return Snapshot{}, fmt.Errorf("scan user: %w", err)
		}
		userNode(userID).settings = json.RawMessage(settings)
	}
	if err := settingsRows.Err(); err != nil {
		settingsRows.Close()
		return Snapshot{}, fmt.Errorf("export users: %w", err)
	}
	settingsRows.Close()

	recordRows, err := tx.Query(ctx,
		`SELECT user_id, table_name, record_id, data, c, u FROM records`)
	if err != nil {
		return Snapshot{}, fmt.Errorf("export records: %w", err)
	}

	records := 0
	for recordRows.Next() {
		var userID, table, recordID string
		var data []byte
		var c *int64
		var u int64
		if err := recordRows.Scan(&userID, &table, &recordID, &data, &c, &u); err != nil {
			recordRows.Close()
			return Snapshot{}, fmt.Errorf("scan record: %w", err)
		}

		user := userNode(userID)
		if user.tables == nil {
			user.tables = map[string]map[string]json.RawMessage{}
		}
		if user.tables[table] == nil {
			user.tables[table] = map[string]json.RawMessage{}
		}
		user.tables[table][recordID] = exportRecord(data, c, u)
		records++
	}
	if err := recordRows.Err(); err != nil {
		recordRows.Close()
		return Snapshot{}, fmt.Errorf("export records: %w", err)
	}
	recordRows.Close()

	if err := tx.Commit(ctx); err != nil {
		return Snapshot{}, fmt.Errorf("commit export: %w", err)
	}

	dump := make(map[string]json.RawMessage, len(users))
	for userID, user := range users {
		node := make(map[string]json.RawMessage, len(user.tables)+1)
		if user.settings != nil {
			node["settings"] = user.settings
		}
		for table, tableRecords := range user.tables {
			raw, err := json.Marshal(tableRecords)
			if err != nil {
				return Snapshot{}, fmt.Errorf("marshal %s/%s: %w", userID, table, err)
			}
			node[table] = raw
		}

		raw, err := json.Marshal(node)
		if err != nil {
			return Snapshot{}, fmt.Errorf("marshal user %s: %w", userID, err)
		}
		dump[userID] = raw
	}

	out, err := json.Marshal(dump)
	if err != nil {
		return Snapshot{}, fmt.Errorf("marshal export: %w", err)
	}

	return Snapshot{JSON: out, Users: len(users), Records: records}, nil
}

// exportRecord rebuilds an RTDB record from its stored fields plus c/u. The
// stored data is a jsonb object, so its field values survive verbatim.
func exportRecord(data []byte, c *int64, u int64) json.RawMessage {
	fields := map[string]json.RawMessage{}
	if err := json.Unmarshal(data, &fields); err != nil {
		fields = map[string]json.RawMessage{}
	}

	if c != nil {
		fields["c"] = json.RawMessage(strconv.FormatInt(*c, 10))
	}
	fields["u"] = json.RawMessage(strconv.FormatInt(u, 10))

	raw, err := json.Marshal(fields)
	if err != nil {
		return json.RawMessage("{}")
	}
	return raw
}
