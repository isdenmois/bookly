import _ from 'lodash';

import { api } from '../base/api';

export type Params = { q: string };

export interface RemoteAuthor {
  id: string;
  name: string;
  add?: string;
}

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
function response(data: any): RemoteAuthor[] {
  const authors = _.find(data, (m: any) => m.type === 'autors') || {};

  if (authors.matches?.length) {
    return authors.matches.map((a: any) => ({
      id: a.autor_id.toString(),
      name: a.rusname || a.name,
      add: createAdd(a),
    }));
  }

  const works = _.find(data, (m: any) => m.type === 'works') || {};

  if (works.matches?.length) {
    return _.uniqBy<any>(works.matches, 'autor_id')
      .filter((a: any) => a.autor_id)
      .map((a: any) => ({ id: a.autor_id.toString(), name: a.autor_rusname }));
  }

  return [];
}

function createAdd(author: any) {
  const res: (string | number)[] = [];

  if (author.country) {
    res.push(author.country);
  }

  if (author.birthyear) {
    if (author.deathyear) {
      res.push(`${author.birthyear}-${author.deathyear}`);
    } else {
      res.push(author.birthyear);
    }
  }

  return res.join(', ');
}

export default api
  .get<Params>('/searchmain')
  .query('q', q => q.trim().replace(/\s+/g, '+'))
  .response<RemoteAuthor[]>(response);
