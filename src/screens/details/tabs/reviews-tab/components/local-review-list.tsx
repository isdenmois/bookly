import React from 'react';

import withObservables from '@nozbe/with-observables';
import _ from 'lodash';

import type Book from '@/store/book';
import type Review from '@/store/review';

import { LocalReview } from './local-review';

interface Props {
  book: Book;
  reviews?: Review[];
}

const withReviews: Function = withObservables(['book'], ({ book }: Props) =>
  book.reviews
    ? {
        reviews: book.reviews.observeWithColumns(['body']),
      }
    : {},
);

@withReviews
export class LocalReviewList extends React.Component<Props> {
  render() {
    return _.map(this.props.reviews, review => <LocalReview key={review.id} book={this.props.book} review={review} />);
  }
}
