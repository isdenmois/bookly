import { api } from '../base/api';

export interface RemoteEditionDetail {
  content: string[];
  [key: string]: unknown;
}

type Query = (id: string | number) => Promise<RemoteEditionDetail>;
export default api.get<Query>('/edition/:id').query(id => ({ id, content: 1 }));
