import _ from 'lodash';

import { api } from '../base/api';
import type { SyncChanges } from './types';

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
const response = {
  authors: 'authors',
  lists: 'lists',
  books: parseBooks,
  book_authors: parseBookAuthors,
  reviews: parseReviews,
  list_books: parseListBooks,
};

export default api
  .get<number>('/sync/:userId')
  .query((sync: number) => ({ sync, tables: Object.keys(response) }))
  .response<SyncChanges>(response);

function parseBooks(changes: any) {
  changes.books.created = _.map(changes.books.created, bookParse);
  changes.books.updated = _.map(changes.books.updated, bookParse);

  return changes.books;
}

function parseBookAuthors(changes: any) {
  changes.book_authors.created = _.map(changes.book_authors.created, bookAuthorParse);

  return changes.book_authors;
}

function parseReviews(changes: any) {
  changes.reviews.created = _.map(changes.reviews.created, reviewParse);
  changes.reviews.updated = _.map(changes.reviews.updated, reviewParse);

  return changes.reviews;
}

function bookAuthorParse(bookAuthor: any) {
  const [book_id, author_id] = bookAuthor.id
    .replace(/l_/gi, 'l-')
    .split('_')
    .map((i: string) => i.replace('l-', 'l_'));

  return { ...bookAuthor, author_id, book_id };
}

function bookParse(book: any) {
  book.search = book.search ? `${book.title};${book.search}` : book.title;
  book.thumbnail = book.thumbnail?.toString();
  return book;
}

function reviewParse(review: any) {
  [review.book_id] = review.id.split('_');

  return review;
}

function parseListBooks(changes: any) {
  changes.list_books.created = _.map(changes.list_books.created, (listBook: any) => {
    const [list_id, book_id] = listBook.id
      .replace(/l_/gi, 'l-')
      .split('_')
      .map((i: string) => i.replace('l-', 'l_'));

    return { ...listBook, list_id, book_id };
  });

  return changes.list_books;
}
