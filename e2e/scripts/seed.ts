/**
 * Seeds the local Go sync server (server/, docker compose) with the e2e fixture:
 * POST /api/import with {"e2e": <e2e/stubs/db.json>}.
 *
 * Run once via `just e2e-seed` after `just e2e-server`. Re-running is safe
 * (backup-wins upsert), but it is NOT a reset: records created by test runs
 * survive. For a pristine pass run `just e2e-reset` first.
 *
 * Usage: bun run e2e/scripts/seed.ts
 */
import { readFile } from 'node:fs/promises';

const SERVER_URL = process.env.E2E_SERVER_URL || 'http://localhost:8080';
const USER_ID = 'e2e';

async function waitForServer(attempts = 30, delayMs = 1000): Promise<void> {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await fetch(SERVER_URL);
      return;
    } catch {
      console.log(`[seed] Waiting for server at ${SERVER_URL} (${attempt}/${attempts})...`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  throw new Error(`Server at ${SERVER_URL} is not reachable`);
}

async function main(): Promise<void> {
  await waitForServer();

  const dbPath = new URL('../stubs/db.json', import.meta.url);
  const db = JSON.parse(await readFile(dbPath, 'utf8'));

  const response = await fetch(`${SERVER_URL}/api/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ [USER_ID]: db }),
  });

  if (!response.ok) {
    throw new Error(`Import failed: ${response.status} ${await response.text()}`);
  }

  console.log('[seed] Imported fixture for user', USER_ID, await response.json());
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
