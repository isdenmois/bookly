import _ from 'lodash';

import { api } from '../base/api';

type Params = { w: string };

export interface RemoteWork {
  id: string;
  title: string;
  thumbnail: string | null;
  author: string;
  authors: { id: string; name: string }[];
  type: string;
  search: string;
}

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
export default api
  .get<Params>('/search-ids')
  .query('w')
  .response<RemoteWork[]>(obj => works((obj as any).works));

function works(ws: any): RemoteWork[] {
  return _.map(ws, (w: any) => ({
    id: w.id.toString(),
    title: w.name || w.name_orig,
    thumbnail: w.image ? `https://${w.image}` : null,
    author: _.map(w.creators?.authors, 'name').join(', '),
    authors: _.map(w.creators?.authors, (a: any) => ({ id: a.id.toString(), name: a.name })),
    type: w.name_type_icon,
    search: [w.name, w.name_orig, w.altname].filter(_.identity).join(';'),
  }));
}
