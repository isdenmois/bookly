# Bookly Syncer

Go + Postgres replacement for the Firebase RTDB syncer that used to live in
`dist/api` (Vercel functions). Wire-compatible with the old API — the app
only needs its env vars repointed.

## Run

```bash
docker compose up --build -d   # app on :8080, postgres on :5433 (host)
```

Migrations run automatically on boot.

### Configuration

| Env var        | Default                                                          | Purpose                                                |
| -------------- | ---------------------------------------------------------------- | ------------------------------------------------------ |
| `DATABASE_URL` | `postgres://bookly:bookly@localhost:5433/bookly?sslmode=disable` | Postgres connection string                             |
| `PORT`         | `8080`                                                           | HTTP listen port                                       |
| `IMPORT_TOKEN` | _(empty)_                                                        | When set, `POST /api/import` requires `X-Import-Token` |
| `LL_HOST`      | _(empty)_                                                        | LiveLib proxy upstream (empty disables the proxy)      |
| `LL_UA`        | _(empty)_                                                        | User-Agent for the LiveLib proxy                       |

## API

| Method & path                              | Purpose                                                   |
| ------------------------------------------ | --------------------------------------------------------- |
| `GET /api/sync/{userId}?sync=N&tables[]=…` | Delta pull (`u >= N`, split into created/updated/deleted) |
| `POST /api/sync/{userId}?sync=N`           | Push `{table: {created, updated, deleted}}`               |
| `POST /api/remove-deleted/{userId}`        | Purge tombstones in `book_authors`, `books`, `reviews`    |
| `POST /api/import`                         | Import an RTDB backup export (see below)                  |
| `ANY /api/livelib/*`                       | Reverse proxy to `LL_HOST/apiapp/v2.0/*`                  |
| `GET/PUT /{userId}/settings.json`          | Firebase RTDB REST emulation for settings                 |

Storage is a flat `records (user_id, table_name, record_id, data jsonb, c, u)`
table mirroring the old RTDB layout: `c`/`u` are ms timestamps, `c IS NULL`
marks a tombstone. The quirks of the original are preserved deliberately —
first-sync pull returns no tombstones, a record with `c == cursor` is
skipped, push tables without a `created` array are ignored, `updated` merges
field-wise (a `null` value deletes the key), and a push to an unknown user
succeeds and implicitly creates it.

## Importing the Firebase backup

Export the database from the Firebase console (Realtime Database → Export
JSON) and post it:

```bash
curl -X POST https://<host>/api/import \
  -H 'Content-Type: application/json' \
  -H 'X-Import-Token: <token, if IMPORT_TOKEN is set>' \
  --data-binary @firebase-export.json
```

The body is the raw export (`{"<userId>": {"<table>": {"<recordId>": {…}}}}`,
optionally with a `settings` child). Records are upserted with their original
`c`/`u` timestamps; rows absent from the backup are kept.

## Tests

Contract tests pin the wire protocol against a real Postgres:

```bash
make test   # boots the compose db, runs go test
```

## Rollout

1. Deploy: `docker compose up --build -d` on the host.
2. Import the RTDB backup via `POST /api/import`.
3. Point the app env at the server (see `src/services/config.ts`):
   `SYNC_URL=https://<host>/api`, `SYNC_SETTINGS_URL=https://<host>`.
4. Verify a device sync, then decommission the Vercel functions and the
   Firebase project.
