import _ from 'lodash';

import { api } from '../base/api';

type Params = { q: string };

export interface RemoteSearchBook {
  id: string;
  title: string;
  thumbnail: string;
  author: string;
  authors: { id: string; name: string }[];
  type: string;
  search: string;
}

export interface SearchBooksResult {
  items: RemoteSearchBook[];
  total: number;
}

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
const response = {
  items: (result: any) =>
    _.map(result.matches, (w: any) => ({
      id: String(w.work_id),
      title: w.rusname || w.name,
      thumbnail: String(w.pic_edition_id_auto || w.pic_edition_id || ''),
      author: w.autor_rusname,
      authors: [{ id: String(w.autor_id), name: w.autor_rusname }],
      type: w.name_eng,
      search: [w.name, w.rusname, w.altname].filter(_.identity).join(';'),
    })),
  total: 'total',
};

export default api
  .get<Params>('/search-works')
  .query('q', q => q.trim().replace(/\s+/g, '+'))
  .response<SearchBooksResult>(response);
