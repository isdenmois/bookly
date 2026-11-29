import type { Database } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { immutableRelation } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';
import type Relation from '@nozbe/watermelondb/Relation';

import type Author from './author';
import type Book from './book';

export default class BookAuthor extends Model {
  static table = 'book_authors';
  static associations: Associations = {
    authors: { type: 'belongs_to', key: 'author_id' },
    books: { type: 'belongs_to', key: 'book_id' },
  };

  @immutableRelation('authors', 'author_id') author!: Relation<Author>;
  @immutableRelation('books', 'book_id') book!: Relation<Book>;
}

export interface BookAuthorCreateData {
  id: string;
  authors?: { id: string }[];
}

export function prepareBookAuthors(database: Database, book: BookAuthorCreateData) {
  const bookAuthors = database.collections.get<BookAuthor>('book_authors');

  return (book.authors || []).map(author =>
    bookAuthors.prepareCreate(bookAuthor => {
      bookAuthor._raw.id = `${book.id}_${author.id}`;
      bookAuthor.book.id = book.id;
      bookAuthor.author.id = author.id;
    }),
  );
}
