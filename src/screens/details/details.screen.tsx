import React from 'react';
import type { Route } from 'react-native-tab-view';

import _ from 'lodash';

import { Fetcher, Screen } from '@/components';
import type { MainRoutes, MainScreenProps } from '@/navigation/routes';
import { api, t } from '@/services';
import type { LiveLibBook } from '@/services/api/livelib/book';
import type Book from '@/store/book';
import type { BookExtended } from '@/types/book-extended';
import { BOOK_TYPES } from '@/types/book-types';

import { BookDetails } from './details';
import { ChildrenTab } from './tabs/children-tab';
import { DetailsTab } from './tabs/details-tab';
import { ReviewsTab } from './tabs/reviews-tab';
import { SimilarTab } from './tabs/similar-tab';

type Props = MainScreenProps<MainRoutes.Details>;

const SHOW_SIMILARS_ON = [BOOK_TYPES.novel, BOOK_TYPES.story, BOOK_TYPES.shortstory];

const TABS = {
  MAIN: { key: 'main', title: 'details.briefly', component: DetailsTab },
  CHILDREN: { key: 'children', title: 'details.content', component: ChildrenTab },
  REVIEWS: { key: 'reviews', title: 'details.reviews', component: ReviewsTab },
  SIMILAR: { key: 'similar', title: 'details.similar', component: SimilarTab },
  DETAILS: { key: 'details', title: 'details.details', component: DetailsTab },
  LIVELIB: { key: 'livelib', title: 'details.details', component: DetailsTab },
};

export class DetailsScreen extends React.Component<Props> {
  get isLiveLib() {
    return this.props.route.params.bookId.startsWith('l_');
  }

  showChildren(book: BookExtended) {
    return _.size(book.children) > 0;
  }

  showSimilar(book: BookExtended) {
    return !this.isLiveLib && !!book.type && SHOW_SIMILARS_ON.includes(book.type as any);
  }

  tabs: Route[] | null = null;

  render() {
    return (
      <Screen>
        <Fetcher api={this.isLiveLib ? api.lBook : api.book} bookId={this.props.route.params.bookId} collection='books'>
          {this.renderResult}
        </Fetcher>
      </Screen>
    );
  }

  renderResult = (book: Book & BookExtended & LiveLibBook) => {
    const isExist = book && !!book.status;
    const params = this.props.route.params;

    if (params.extra && !isExist) {
      Object.assign(book, params.extra);
    }

    if (!this.tabs) {
      this.tabs = [
        ...(this.isLiveLib ? [TABS.LIVELIB] : [TABS.MAIN]),
        ...(this.showChildren(book) ? [TABS.CHILDREN] : []),
        TABS.REVIEWS,
        ...(this.showSimilar(book) ? [TABS.SIMILAR] : []),
        ...(this.isLiveLib ? [] : [TABS.DETAILS]),
      ].map(tab => Object.assign(tab, { title: t(tab.title) }));
    }

    const tabs = this.tabs;
    let initialTab = params.initialTab ? tabs.findIndex(tab => tab.key === params.initialTab) : 0;
    initialTab = Math.max(initialTab, 0);

    return (
      <BookDetails
        tabs={tabs}
        initialTab={initialTab}
        book={book}
        isExist={isExist}
        fantlabId={params.fantlabId}
        targetBookId={params.targetBookId}
      />
    );
  };

  goBack = () => this.props.navigation.goBack();
}
