import _ from 'lodash';

import { api } from '../base/api';
import type { SyncChanges } from './types';

type PushChanges = (sync: number, changes: SyncChanges) => Promise<void>;

export default api
  .post<PushChanges>('/sync/:userId')
  .contentType('application/json')
  .query((sync: number) => ({ sync: sync - 1 }))
  .body((sync: number, body: SyncChanges) => preparePushChanges(body));

// The payload is built from unvalidated database rows, hence `any` here.
function preparePushChanges(changes: any) {
  return {
    authors: changes.authors,
    books: {
      created: _.map(changes.books.created, bookSerialize),
      updated: _.map(changes.books.updated, bookSerialize),
      deleted: changes.books.deleted,
    },
    book_authors: {
      created: _.map(changes.book_authors.created, (ba: any) => _.omit(ba, ['author_id', 'book_id'])),
      updated: changes.book_authors.updated,
      deleted: changes.book_authors.deleted,
    },
    reviews: {
      created: _.map(changes.reviews.created, reviewSerialize),
      updated: _.map(changes.reviews.updated, reviewSerialize),
      deleted: changes.reviews.deleted,
    },
    lists: {
      created: changes.lists.created,
      updated: changes.lists.updated,
      deleted: changes.lists.deleted,
    },
    list_books: {
      created: _.map(changes.list_books.created, (ba: any) => _.omit(ba, ['list_id', 'book_id'])),
      updated: changes.list_books.updated,
      deleted: changes.list_books.deleted,
    },
  };
}

function bookSerialize(book: any) {
  return _.omitBy(
    {
      ...book,
      paper: book.paper || null,
      audio: book.audio || null,
      withoutTranslation: book.withoutTranslation || null,
      leave: book.leave || null,
      thumbnail: +book.thumbnail || book.thumbnail,
      search: book.search
        ?.split(';')
        .filter((s: string) => s !== book.title)
        .join(';'),
    },
    isEmpty,
  );
}

function reviewSerialize(review: any) {
  return _.omitBy(_.pick(review, ['id', 'date', 'body']), isEmpty);
}

function isEmpty(value: unknown) {
  return value === null || value === undefined || value === '';
}
