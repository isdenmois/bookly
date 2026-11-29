package api

import (
	"encoding/json"
	"testing"

	"bookly-server/internal/store"
)

func TestRecordJSON(t *testing.T) {
	created := int64(1000)

	tests := []struct {
		name          string
		row           store.Record
		mapTimestamps bool
		want          string
	}{
		{
			name: "empty data",
			row:  store.Record{ID: "r1", Data: []byte(`{}`), C: &created, U: 1000},
			want: `{"id":"r1"}`,
		},
		{
			name: "fields are preserved verbatim",
			row:  store.Record{ID: "r1", Data: []byte(`{"title":"X","n":5}`), C: &created, U: 1000},
			want: `{"id":"r1","title":"X","n":5}`,
		},
		{
			name:          "books get created_at/updated_at",
			row:           store.Record{ID: "r1", Data: []byte(`{"title":"X"}`), C: &created, U: 2000},
			mapTimestamps: true,
			want:          `{"id":"r1","title":"X","created_at":1000,"updated_at":2000}`,
		},
		{
			name:          "tombstone has no timestamps",
			row:           store.Record{ID: "r1", Data: []byte(`{}`), U: 2000},
			mapTimestamps: true,
			want:          `{"id":"r1"}`,
		},
		{
			name: "id is json-escaped",
			row:  store.Record{ID: `a"b`, Data: []byte(`{}`), C: &created, U: 1},
			want: `{"id":"a\"b"}`,
		},
		{
			name: "non-object data falls back to empty object",
			row:  store.Record{ID: "r1", Data: []byte(`null`), C: &created, U: 1},
			want: `{"id":"r1"}`,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := recordJSON(tt.row, tt.mapTimestamps)
			if string(got) != tt.want {
				t.Errorf("recordJSON() = %s, want %s", got, tt.want)
			}
			var decoded map[string]any
			if err := json.Unmarshal(got, &decoded); err != nil {
				t.Errorf("recordJSON() produced invalid JSON: %v", err)
			}
		})
	}
}
