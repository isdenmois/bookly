import _ from 'lodash';

import { LIVELIB_APIKEY } from '@/services/config';

import { api } from '../base/api';

type Params = { q: string; page?: number };

const fields = 'id,name,author_name,author_id,pic_200';

export interface LiveLibSearchBook {
  id: string;
  title: string;
  author: string;
  authors: { id: string; name: string }[];
  thumbnail: string;
  search: string;
  type: string;
}

export interface LiveLibSearchResult {
  items: LiveLibSearchBook[];
  total: number;
}

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
function response(r: any): LiveLibSearchResult {
  const items = _.map(r.data, (b: any) => ({
    id: `l_${b.id}`,
    title: b.name,
    author: b.author_name,
    authors: [{ id: `l_${b.author_id}`, name: b.author_name }],
    thumbnail: b.pic_200,
    search: b.name,
    type: 'novel',
  }));

  return { items, total: r.count || 0 };
}

export default api
  .get<Params>('/search/books')
  .query(({ q, page }: Params) => ({ q, andyll: LIVELIB_APIKEY, start: page, count: 24, fields }))
  .response<LiveLibSearchResult>(response);
