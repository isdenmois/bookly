import type { Database } from '@nozbe/watermelondb';
import { Model, Q } from '@nozbe/watermelondb';
import { immutableRelation } from '@nozbe/watermelondb/decorators';
import field from '@nozbe/watermelondb/decorators/field';
import type { Associations } from '@nozbe/watermelondb/Model';
import type Relation from '@nozbe/watermelondb/Relation';

import type Book from './book';
import type List from './list';

export default class ListBook extends Model {
  static table = 'list_books';
  static associations: Associations = {
    lists: { type: 'belongs_to', key: 'list_id' },
    books: { type: 'belongs_to', key: 'book_id' },
  };

  @field('list_id') listId!: string;
  @immutableRelation('lists', 'list_id') list!: Relation<List>;
  @immutableRelation('books', 'book_id') book!: Relation<Book>;
}

export function prepareListBooks(database: Database, bookId: string, lists: string[]) {
  const listBooks = database.collections.get<ListBook>('list_books');

  return lists.map(listId =>
    listBooks.prepareCreate(listBook => {
      listBook._raw.id = `${listId}_${bookId}`;
      listBook.list.id = listId;
      listBook.book.id = bookId;
    }),
  );
}

export async function prepareRemove(database: Database, bookId: string, ids: string[]) {
  const listBooks = database.collections.get<ListBook>('list_books');
  const list = await listBooks.query(Q.where('book_id', bookId), Q.where('list_id', Q.oneOf(ids))).fetch();

  return list.map(item => item.prepareMarkAsDeleted());
}

export function prepareAddBooks(database: Database, listId: string, bookIds: string[]) {
  const listBooks = database.collections.get<ListBook>('list_books');

  return bookIds.map(bookId =>
    listBooks.prepareCreate(listBook => {
      listBook._raw.id = `${listId}_${bookId}`;
      listBook.list.id = listId;
      listBook.book.id = bookId;
    }),
  );
}

export async function prepareRemoveBooks(database: Database, listId: string, bookIds: string[]) {
  const listBooks = database.collections.get<ListBook>('list_books');
  const list = await listBooks.query(Q.where('list_id', listId), Q.where('book_id', Q.oneOf(bookIds))).fetch();

  return list.map(item => item.prepareMarkAsDeleted());
}
