import type { Database, Query } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { children, date, field, json, readonly, writer } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';
import _ from 'lodash';

import type { BOOK_STATUSES } from '@/types/book-statuses.enum';

import type { AuthorData } from './author';
import { prepareMissedAuthors } from './author';
import type BookAuthor from './book-author';
import { prepareBookAuthors } from './book-author';
import type ListBook from './list-book';
import { prepareListBooks } from './list-book';
import type Review from './review';

const FIELDS = <const>[
  'title',
  'author',
  'thumbnail',
  'type',
  'search',
  'status',
  'rating',
  'date',
  'lid',
  'paper',
  'withoutTranslation',
  'audio',
  'leave',
  'reads',
];

export const READ_FIELDS = <const>['date', 'audio', 'withoutTranslation', 'paper', 'leave', 'rating'];

type BookFields = (typeof FIELDS)[number];

export type Read = Pick<Book, (typeof READ_FIELDS)[number]>;

export type BookData = Pick<Book, BookFields>;

export type BookCreateData = Partial<BookData> & {
  id: string;
  authors?: AuthorData[];
};

// Raw JSON from the database; rows are shaped by the writer in `setData`.
const sanitizeReads = (raw: any): Read[] =>
  Array.isArray(raw) ? raw.map(row => ({ ...row, date: new Date(row.date) })) : [];

export default class Book extends Model {
  static table = 'books';
  static associations: Associations = {
    book_authors: { type: 'has_many', foreignKey: 'book_id' },
    list_books: { type: 'has_many', foreignKey: 'book_id' },
    reviews: { type: 'has_many', foreignKey: 'book_id' },
  };

  @field('lid') lid!: string | null;
  @field('title') title!: string;
  @field('author') author!: string;
  @field('status') status!: BOOK_STATUSES;
  @field('thumbnail') thumbnail!: string | null;
  @field('rating') rating!: number | null;
  @date('date') date!: Date | null;
  @field('type') type!: string | null;
  @field('search') search!: string | null;
  @field('paper') paper!: boolean | null;
  @field('without_translation') withoutTranslation!: boolean | null;
  @field('audio') audio!: boolean | null;
  @field('leave') leave!: boolean | null;
  @json('reads', sanitizeReads) reads!: Read[];

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // @lazy authors = this.collections.get('authors').query(Q.on('book_authors', 'book_id', this.id));
  @children('book_authors') bookAuthors!: Query<BookAuthor>;
  @children('list_books') listBooks!: Query<ListBook>;
  @children('reviews') reviews!: Query<Review>;

  @writer setData(data: Partial<BookData>) {
    return this.update(() => {
      Object.assign(this, data);
    });
  }

  @writer setStatus(status: BOOK_STATUSES) {
    return this.update(() => {
      this.status = status;
    });
  }

  @writer setThumbnail(thumbnail: string | null) {
    return this.update(() => {
      this.thumbnail = thumbnail ? thumbnail.toString() : null;
    });
  }

  async markAsDeleted() {
    await this.bookAuthors.markAllAsDeleted();
    await this.listBooks.markAllAsDeleted();
    await this.reviews.markAllAsDeleted();
    await super.markAsDeleted();
  }
}

export async function createBook(database: Database, data: BookCreateData, lists: string[]): Promise<Book> {
  const record = database.collections.get<Book>('books').prepareCreate(book => {
    book._raw.id = data.id;
    // Field names come from `FIELDS`, so the write itself is dynamic.
    _.forEach(FIELDS, f => {
      (book as any)[f] = (data as any)[f] || null;
    });
  });

  await database.batch(
    record,
    ...(await prepareMissedAuthors(database, data.authors)),
    ...prepareBookAuthors(database, data),
    ...prepareListBooks(database, data.id, lists),
  );

  return record;
}
