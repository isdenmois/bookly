import type { FC } from 'react';

import { Fetcher } from '@/components';
import { api } from '@/services';
import type { RemoteReview as IRemoteReview } from '@/services/api/fantlab/review-list';

import { RemoteReview } from './remote-review';

interface Props {
  bookId: string;
  sort: string;
  type: string;
}

const renderReview = (review: IRemoteReview) => <RemoteReview key={review.id} review={review} />;

export const FantlabReviewList: FC<Props> = ({ bookId, sort, type }) => {
  const apiProp = type === 'Fantlab' ? api.reviewList : api.lReviews;

  return (
    <Fetcher api={apiProp} bookId={bookId} sortBy={sort}>
      {renderReview}
    </Fetcher>
  );
};
