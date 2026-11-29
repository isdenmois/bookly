import type { Database } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { date, field, immutableRelation, writer } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';
import type Relation from '@nozbe/watermelondb/Relation';

import { format } from '@/utils/date';

import type Book from './book';

type ReviewFields = 'id' | 'date' | 'body';

export type ReviewData = Pick<Review, ReviewFields>;

export default class Review extends Model {
  static table = 'reviews';

  static associations: Associations = {
    books: { type: 'belongs_to', key: 'book_id' },
  };

  @immutableRelation('books', 'book_id') book!: Relation<Book>;
  @date('date') date!: Date;
  @field('body') body!: string;

  @writer setBody(body: string) {
    return this.update(() => {
      this.body = body;
    });
  }
}

export async function createReview(database: Database, book: Book, body: string): Promise<Review> {
  const record = database.collections.get<Review>('reviews').prepareCreate(review => {
    const created = new Date();

    review._raw.id = `${book.id}_${format(created, 'YYMMDDHHmm')}`;

    created.setHours(12, 0, 0, 0);

    review.book.id = book.id;
    review.date = created;
    review.body = body;
  });

  await database.batch(record);

  return record;
}
