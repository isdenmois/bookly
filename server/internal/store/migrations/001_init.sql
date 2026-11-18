-- Mirrors the Firebase RTDB layout: one flat tree per user with a child per
-- table keyed by record id. c = created-at (ms), u = updated-at (ms);
-- c IS NULL marks a tombstone (RTDB node holding only `u`).

CREATE TABLE IF NOT EXISTS users (
    user_id  text PRIMARY KEY,
    settings jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS records (
    user_id    text NOT NULL,
    table_name text NOT NULL,
    record_id  text NOT NULL,
    data       jsonb NOT NULL DEFAULT '{}',
    c          bigint,
    u          bigint NOT NULL,
    PRIMARY KEY (user_id, table_name, record_id)
);

CREATE INDEX IF NOT EXISTS records_sync_idx ON records (user_id, table_name, u);
