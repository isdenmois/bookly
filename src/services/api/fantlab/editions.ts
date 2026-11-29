import _ from 'lodash';

import { api } from '../base/api';

type Params = { e: string };

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
export default api
  .get<Params>('/search-ids')
  .query('e')
  .response<Edition[]>(obj => editions((obj as any).editions));

function editions(e: any): Edition[] {
  return _.map(e, (el: any) => ({ ...el, thumbnail: el.image ? `https://fantlab.ru${el.image}` : null }));
}

export interface Edition {
  copies: number;
  id: number;
  image: string;
  isbns: string[];
  thumbnail: string | null;
  pages: number;
  published: number;
  url: string;
  year: number;
}
