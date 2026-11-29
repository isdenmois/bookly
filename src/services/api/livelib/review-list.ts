import _ from 'lodash';

import { LIVELIB_APIKEY } from '@/services/config';

import { api } from '../base/api';
import type { ReviewList } from '../fantlab/review-list';

type Params = { bookId: string; page?: number };

const fields = 'count_pluses,creation_datetime,id,rating,text,user(pic_100,login)';

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
function response(r: any): ReviewList {
  const items = _.map(r.data, (i: any) => ({
    id: `l_${i.id}`,
    body: i.text,
    likes: i.count_pluses,
    date: i.creation_datetime,
    rating: i.rating,
    user: i.user?.login,
    userId: i.user?.login,
    userAvatar: i.user?.pic_100,
  }));

  return { items, total: r.count || 0 };
}

export default api
  .get<Params>('/books/:bookId/reviews', true)
  .query(({ bookId, page }: Params) => ({
    bookId: bookId.replace('l_', ''),
    start: page,
    count: 24,
    andyll: LIVELIB_APIKEY,
    fields,
  }))
  .response<ReviewList>(response);
