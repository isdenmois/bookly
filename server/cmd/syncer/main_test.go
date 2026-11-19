package main

import "testing"

func TestBackupKeep(t *testing.T) {
	for raw, want := range map[string]int{
		"":     7,
		"0":    0,
		"3":    3,
		"7":    7,
		"-1":   7,
		"junk": 7,
	} {
		t.Setenv("BACKUP_KEEP", raw)
		if got := backupKeep(); got != want {
			t.Errorf("BACKUP_KEEP=%q: got %d, want %d", raw, got, want)
		}
	}
}
