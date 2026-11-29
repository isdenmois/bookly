export interface SyncTableChanges<T = unknown> {
  created: T[];
  updated: T[];
  deleted: string[];
}

/** Payload exchanged with the sync server, one bucket per table. */
export interface SyncChanges {
  authors: SyncTableChanges;
  lists: SyncTableChanges;
  books: SyncTableChanges;
  book_authors: SyncTableChanges;
  reviews: SyncTableChanges;
  list_books: SyncTableChanges;
}
