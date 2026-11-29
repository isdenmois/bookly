import React, { createRef } from 'react';
import { View } from 'react-native';
import { type EdgeInsets, SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import type { Where } from '@nozbe/watermelondb/QueryDescription';
import _ from 'lodash';

import { Button, Icon, Screen, ScreenHeader } from '@/components';
import type { AppParamList, MainScreenProps } from '@/navigation/routes';
import { MainRoutes, ModalRoutes } from '@/navigation/routes';
import { openModal, settings, t } from '@/services';
import type Book from '@/store/book';
import type { BookFilters, BookSort } from '@/types/book-filters';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';
import { withScroll } from '@/utils/scroll-to-top';

import { createQueryState } from './book-list.service';
import { BookList } from './components/book-list';

const READ_LIST_FILTERS = ['title', 'year', 'author', 'type', 'date', 'rating', 'paper', 'isLiveLib', 'audio'];

const READ_LIST_SORTS = ['date', 'title', 'rating', 'author', 'id'];

type Props<RouteName extends MainRoutes.ReadList | MainRoutes.WishList> = MainScreenProps<RouteName>;

type ListParams = NonNullable<AppParamList[MainRoutes.ReadList]>;

interface State {
  query: Where[];
  sort: BookSort;
  filters: Partial<BookFilters>;
}

export class ReadList<
  RouteName extends MainRoutes.ReadList | MainRoutes.WishList = MainRoutes.ReadList,
> extends React.Component<Props<RouteName>, State> {
  static contextType = SafeAreaInsetsContext;
  declare context: EdgeInsets | null;

  get params(): ListParams {
    return (this.props.route.params ?? {}) as ListParams;
  }

  state: State = createQueryState(
    {
      status: BOOK_STATUSES.READ,
      ...(this.params.filters || {}),
    },
    this.params.sort || { field: 'date', desc: true },
  );

  readonly = this.params.readonly;
  bookListRef = createRef<any>();

  showTopRate: boolean | null = true;
  showListBookSelect = false;
  filters = READ_LIST_FILTERS;
  sorts = READ_LIST_SORTS;
  title = 'nav.read';

  render() {
    const { query, sort, filters } = this.state;
    const readonly = this.readonly;
    const listId = this.params.listId;

    return (
      <Screen safeBottom>
        <ScreenHeader
          title={this.title}
          query={this.state.filters.title}
          onSearch={readonly ? undefined : this.setSearch}
        />
        <BookList
          query={query}
          sort={sort}
          filters={filters}
          onChange={this.setFilters}
          readonly={readonly}
          ref={this.bookListRef}
        />
        <View style={[styles.buttonContainer, { bottom: 10 + (this.context?.bottom ?? 0) }]}>
          <Button
            label={t('modal.filters').toUpperCase()}
            onPress={this.openFiltersModal}
            icon={<Icon name='sliders-h' size={18} color='textPrimary' />}
            style={styles.button}
            textStyle={styles.buttonText}
          />
          {this.showTopRate && settings.topRate && (
            <Button
              label={t('common.top').toUpperCase()}
              onPress={this.openTopRated}
              icon={<Icon name='vials' size={18} color='textPrimary' />}
              style={styles.button}
              textStyle={styles.buttonText}
            />
          )}
          {this.showListBookSelect && listId && (
            <Button
              label={t('modal.list').toUpperCase()}
              onPress={this.openListBookSelect}
              icon={<Icon name='plus' size={18} color='textPrimary' />}
              style={styles.button}
              textStyle={styles.buttonText}
            />
          )}
        </View>
      </Screen>
    );
  }

  setFilters = (filters: Partial<BookFilters>, sort: BookSort = this.state.sort) =>
    this.setState(createQueryState(filters, sort));
  setSearch = (title: string) =>
    this.setState(createQueryState(this.createTitleFilter(title?.trim()), this.state.sort));

  createTitleFilter(title: string) {
    return _.assign({}, this.state.filters, { title });
  }

  openFiltersModal = () =>
    openModal(ModalRoutes.BookFilters, {
      setFilters: this.setFilters,
      filterFields: this.filters as (keyof BookFilters)[],
      sortFields: this.sorts,

      filters: this.state.filters,
      sort: this.state.sort,
    });

  openTopRated = () => {
    const data: Book[] = this.bookListRef.current?.state.values?.books || [];
    if (data.length === 0) return;
    const books = data.map(b => ({
      ..._.pick(b, ['id', 'author', 'thumbnail', 'rating', 'title']),
      date: b.date?.getTime(),
    }));

    this.props.navigation.push(MainRoutes.TopRate, { books });
  };

  openListBookSelect = () => {
    const listId = this.params.listId;

    if (listId) {
      openModal(ModalRoutes.ListBookSelect, { listId });
    }
  };
}

export const ReadListScreen = withScroll<Props<MainRoutes.ReadList>>(ReadList);

const styles = StyleSheet.create(theme => ({
  buttonContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
    backgroundColor: theme.colors.inputBackground,
    elevation: 3,
  },
  buttonText: {
    color: theme.colors.textPrimary,
  },
}));
