import { LIVELIB_APIKEY } from '@/services/config';
import type { ParentBook } from '@/types/book-extended';

import { api } from '../base/api';

type Params = { bookId: string };

const fields =
  'author_id,author_name,name,avg_mark,count_readers,pic_200,id,description,isbn,publishing,year,cycles,series_title,tags';

export interface LiveLibBook {
  id: string;
  title: string;
  author: string;
  authors: any[];
  search: string;
  type: string;
  thumbnail?: string;
  year?: number;
  isbn?: string;
  description?: string;
  series?: string;
  cycles?: ParentBook[];
  publishing?: string;
  tags?: string;
  avgRating?: string | null;
  voters?: number;
}

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
function response(raw: any): LiveLibBook {
  const r = raw.data;

  return {
    id: `l_${r.id}`,
    title: r.name,
    author: r.author_name,
    authors: [{ id: `l_${r.author_id}`, name: r.author_name }],
    thumbnail: r.pic_200 ?? undefined,
    search: r.name,
    type: 'novel',
    year: r.year,
    isbn: r.isbn ?? undefined,
    description: r.description ?? undefined,
    series: r.series_title ?? undefined,
    publishing: r.publishing ?? undefined,
    cycles: (r.cycles || []).map((c: any) => ({
      id: `l_${c.id}`,
      title: c.title,
      type: c.category_name,
    })),
    tags: (r.tags || '')
      .split(',')
      .filter((t: string) => t)
      .map(capitalize)
      .join('\n'),
    avgRating: avgRating(r.avg_mark),
    voters: r.count_readers,
  };
}

function capitalize(s: string) {
  return s[0].toUpperCase() + s.slice(1);
}

function avgRating(rating?: number) {
  if (!rating) return null;

  return `${Math.round(rating * 10) / 10} / 10`;
}

export default api
  .get<Params>('/books/:bookId', true)
  .query(({ bookId }: Params) => ({ bookId: bookId.replace('l_', ''), andyll: LIVELIB_APIKEY, fields }))
  .response<LiveLibBook>(response);
