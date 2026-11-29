import { api } from '../base/api';

export interface RemoveDeletedResponse {
  deleted: number;
}

type RemoveDeletedRequest = () => Promise<RemoveDeletedResponse>;

export default api.post<RemoveDeletedRequest>('/remove-deleted/:userId');
