import type { Collection, Database } from '@nozbe/watermelondb';
import { Model, Q } from '@nozbe/watermelondb';
import { field, writer } from '@nozbe/watermelondb/decorators';

type AuthorFields = 'id' | 'name';

export type AuthorData = Pick<Author, AuthorFields> & Partial<Pick<Author, 'add' | 'fav'>>;

export default class Author extends Model {
  static table = 'authors';
  static associations = {
    book_authors: { type: 'has_many', foreignKey: 'author_id' },
  } as const;

  @field('name') name!: string;
  @field('fav') fav!: boolean;
  @field('add') add!: string | null;
  // @lazy books = this.collections.get('books').query(Q.on('book_authors', 'author_id', this.id));

  @writer setFav(fav: boolean, add: string) {
    return this.update(() => {
      this.fav = fav;
      this.add = fav ? add : null;
    });
  }
}

export async function prepareMissedAuthors(database: Database, authors: AuthorData[] | undefined): Promise<Model[]> {
  if (!authors?.length) {
    return [];
  }

  const authorsCollection = database.collections.get<Author>('authors');
  const exists = await findExistsAuthors(authorsCollection, authors);
  const created: Model[] = [];

  for (const author of authors) {
    if (exists.includes(author.id)) {
      continue;
    }

    created.push(
      authorsCollection.prepareCreate(a => {
        a._raw.id = author.id;
        a.name = author.name;
      }),
    );
  }

  return created;
}

export function createAuthor(db: Database, data: AuthorData) {
  return db.write(() =>
    db.collections.get<Author>('authors').create(a => {
      const { id, ...rest } = data;
      a._raw.id = id;
      Object.assign(a, rest);
    }),
  );
}

function findExistsAuthors(collection: Collection<Author>, authors: AuthorData[]) {
  return collection
    .query(authorsQuery(authors))
    .fetch()
    .then(exists => exists.map(a => a.id));
}

function authorsQuery(authors: AuthorData[]) {
  return Q.where('id', Q.oneOf(authors.map(a => a.id)));
}
