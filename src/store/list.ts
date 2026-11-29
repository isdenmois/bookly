import type { Database, Query } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { children, field, writer } from '@nozbe/watermelondb/decorators';

import type ListBook from './list-book';

type ListFields = 'id' | 'name';

export type ListData = Pick<List, ListFields>;

export default class List extends Model {
  static table = 'lists';
  static associations = {
    list_books: { type: 'has_many', foreignKey: 'list_id' },
  } as const;

  @field('name') name!: string;
  // @lazy books = this.collections.get('books').query(Q.on('list_books', 'list_id', this.id));
  @children('list_books') lists!: Query<ListBook>;

  @writer setName(name: string) {
    return this.update(() => {
      this.name = name;
    });
  }

  async markAsDeleted() {
    await this.lists.markAllAsDeleted();
    await super.markAsDeleted();
  }
}

export function createList(database: Database, name: string) {
  const lists = database.collections.get<List>('lists');

  return database.write(() =>
    lists.create(list => {
      list.name = name;
    }),
  );
}
