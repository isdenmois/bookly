import _ from 'lodash';

import { api } from '../base/api';

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
const response = {
  items: (l: any) =>
    _.map(l.items, (r: any) => ({
      id: `f_${r.response_id}`,
      body: r.response_text,
      likes: +r.response_votes || 0,
      date: `${r.response_date_iso}:00`,
      rating: r.mark,
      user: r.user_name,
      userId: r.user_id,
      userAvatar: r.user_avatar ? `http:${r.user_avatar}` : null,
    })),
  total: 'total_count',
};

interface Params {
  bookId: string;
  sortBy: string;
}

export default api.get<Params>('/work/:bookId/responses', true).query('sort', 'sortBy').response<ReviewList>(response);

export interface ReviewList {
  items: RemoteReview[];
  total: number;
}

export interface RemoteReview {
  id: string;
  body: string;
  likes: number;
  date: string;
  rating: number;
  user: string;
  userId: string;
  userAvatar: string;
}
