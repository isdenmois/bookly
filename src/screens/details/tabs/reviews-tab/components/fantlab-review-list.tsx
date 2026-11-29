import type { FC } from 'react';
import { useCallback } from 'react';

import { Fetcher } from '@/components';
import { api } from '@/services';
import type { RemoteReview as IRemoteReview } from '@/services/api/fantlab/review-list';

import { RemoteReview } from './remote-review';

interface Props {
  bookId: string;
  sort: string;
  type: string;
}

export const FantlabReviewList: FC<Props> = ({ bookId, sort, type }) => {
  const apiProp = type === 'Fantlab' ? api.reviewList : api.lReviews;
  const renderReview = useCallback((review: IRemoteReview) => <RemoteReview key={review.id} review={review} />, []);

  return (
    <Fetcher api={apiProp} bookId={bookId} sortBy={sort}>
      {renderReview}
    </Fetcher>
  );
};
