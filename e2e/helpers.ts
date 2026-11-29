/**
 * Shared helpers for the Detox suite. They rely on the Detox globals
 * (device, element, by, expect) and on the Go sync server at localhost:8080
 * (Detox reverses that port to the emulator).
 */
const SYNC_URL = 'http://localhost:8080/api';
const USER_ID = 'e2e';

export interface ServerBook {
  id: string;
  status?: string;
  rating?: number;
  date?: number;
}

export type ShelfCounts = { read: number; wish: number };
export type Tab = 'home' | 'shelves' | 'search';
export type Source = 'FantLab' | 'LiveLib';

/** Wipe app state (WatermelonDB + AsyncStorage) and cold-start the app. */
export async function launchFreshApp(): Promise<void> {
  await device.launchApp({ newInstance: true, delete: true });
}

/** Log in as the seeded user and wait for the home screen. */
export async function login(userId: string = USER_ID): Promise<void> {
  await element(by.id('loginField')).typeText(userId);
  await element(by.id('submitButton')).tap();
  await expect(element(by.id('homeScreen'))).toBeVisible();
}

export async function goBack(): Promise<void> {
  await element(by.id('goBackButton')).tap();
}

export async function openTab(tab: Tab): Promise<void> {
  await element(by.id(`${tab}Tab`)).tap();
}

/** Open the shelves tab and assert both totals ("View all (N)"). */
export async function expectShelves({ read, wish }: ShelfCounts): Promise<void> {
  await openTab('shelves');
  await expect(element(by.id('readCount'))).toHaveText(`View all (${read})`);
  await expect(element(by.id('wishCount'))).toHaveText(`View all (${wish})`);
}

/** Pick the book source on the search tab. */
export async function searchSource(source: Source): Promise<void> {
  await element(by.text(source)).tap();
}

/**
 * Type a query into the search tab and submit it; the app pushes the results
 * screen. A previous query is cleared first (the clear icon only renders while
 * the field is non-empty).
 */
export async function searchFor(query: string): Promise<void> {
  // The suite runs on Android only, so narrow away the iOS/collection variants.
  const { text } = (await element(by.id('searchBar')).getAttributes()) as Detox.AndroidElementAttributes;

  if (text) {
    await element(by.id('searchClear')).tap();
  }

  await element(by.id('searchBar')).typeText(`${query}\n`);
}

interface SyncPayload {
  books?: {
    created?: ServerBook[];
    updated?: ServerBook[];
  };
}

async function fetchServerBooks(): Promise<ServerBook[]> {
  const url = `${SYNC_URL}/sync/${USER_ID}?sync=0&tables[]=${encodeURIComponent('books')}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Sync server responded ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as SyncPayload;

  return [...(data.books?.created ?? []), ...(data.books?.updated ?? [])];
}

/**
 * Poll the sync server until the book matches every expected field.
 * Pushes from the app are async, so this bridges the last UI action to the
 * server round-trip.
 */
export async function waitForServerBook(
  id: string,
  expected: Partial<ServerBook>,
  { timeoutMs = 10000, intervalMs = 100 } = {},
): Promise<ServerBook> {
  const deadline = Date.now() + timeoutMs;
  let actual: ServerBook | undefined;

  do {
    actual = (await fetchServerBooks()).find(book => String(book.id) === id);

    if (actual && matches(actual, expected)) {
      return actual;
    }

    await delay(intervalMs);
  } while (Date.now() < deadline);

  throw new Error(`Book ${id} never matched ${JSON.stringify(expected)} (last seen: ${JSON.stringify(actual)})`);
}

function matches(book: ServerBook, expected: Partial<ServerBook>): boolean {
  return (Object.keys(expected) as (keyof ServerBook)[]).every(key => book[key] === expected[key]);
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
