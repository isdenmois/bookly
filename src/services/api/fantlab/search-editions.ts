import { api } from '../base/api';

export interface RemoteEdition {
  edition_id: number;
  name?: string;
  [key: string]: unknown;
}

type Query = (q: string) => Promise<RemoteEdition[]>;
export default api.get<Query>('/search-editions').query(q => ({ q, page: 1, onlymatches: 1 }));
