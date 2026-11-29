import React from 'react';
import { Text } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Where } from '@nozbe/watermelondb/QueryDescription';
import withObservables from '@nozbe/with-observables';
import _ from 'lodash';
import type { Observable } from 'rxjs';

import { BookItem, Button } from '@/components';
import { EmptyResult } from '@/components/fetcher';
import { RecyclerList } from '@/components/recycler-list';
import { t } from '@/services';
import { database } from '@/store';
import type Book from '@/store/book';
import type { BookFilters, BookSort } from '@/types/book-filters';
import { daysAmount } from '@/utils/date';
import { ScrollToTopContext } from '@/utils/scroll-to-top';

import { BookListFilters } from './book-list-filters';

interface Props {
  query: Where[];
  sort: BookSort;
  filters: Partial<BookFilters>;
  onChange: (filters: Partial<BookFilters>) => void;
  mode?: string;
  books?: Book[];
  readonly?: boolean;
}

type OwnProps = Omit<Props, 'books'>;

const YEAR = 1000 * 60 * 60 * 24 * daysAmount();

const withBooks = withObservables<OwnProps, { books: Observable<Book[]> }>(['query', 'sort'], ({ query, sort }) => ({
  books: bookListQuery(query).observeWithColumns(sort ? [sort.field] : []),
}));

const ITEM_HEIGHT = 116;

class BookListComponent extends React.PureComponent<Props> {
  static contextType = ScrollToTopContext;
  declare context: { scroll: () => void; setScroll: (node: any) => void };

  render() {
    if (!this.props.books?.length) {
      return <EmptyResult text='Книги не найдены' />;
    }

    const order = this.props.sort.desc ? 'desc' : 'asc';
    const books = _.orderBy(this.props.books, this.props.sort.field, order);

    return (
      <RecyclerList
        data={books}
        rowRenderer={this.rowRenderer}
        itemHeight={ITEM_HEIGHT}
        contentContainerStyle={styles.scrollContainer}
        ListHeaderComponent={this.renderHeader()}
        ListFooterComponent={this.renderFooter()}
        paddingHorizontal={16}
        ref={this.context.setScroll}
      />
    );
  }

  private renderHeader() {
    return (
      <>
        <BookListFilters filters={this.props.filters} onChange={this.props.onChange} />
        <Text style={styles.found}>
          {t('common.found')}: {this.props.books?.length}
        </Text>
      </>
    );
  }

  private rowRenderer = (type: string | number, book: Book) => {
    return <BookItem book={book} cacheThumbnail />;
  };

  private renderFooter = () => {
    if (this.props.readonly) return null;
    const { year, date } = this.props.filters;
    const sort = this.props.sort;

    if ((!date && !year) || sort.field !== 'date' || !sort.desc) {
      return null;
    }

    const label = year || (date && date.to.getTime() - date.from.getTime() > YEAR) ? 'Еще год' : 'Еще месяц';

    return (
      <Button
        style={styles.moreButton}
        textStyle={styles.buttonText}
        label={label}
        onPress={this.increaseDateFilter}
        testID='anotherYearButton'
      />
    );
  };

  private increaseDateFilter = () => {
    const { year } = this.props.filters;
    let filters = this.props.filters;
    let date = filters.date;

    if (year) {
      filters = _.omit(filters, ['year']);
      date = { from: new Date(year, 0, 1), to: new Date(year, 11, 31) };
    } else if (date) {
      filters = _.clone(filters);
      date = _.clone(date);
    }

    if (!date) {
      return;
    }

    filters.date = date;

    if (year || date.to.getTime() - date.from.getTime() > YEAR) {
      date.from.setFullYear(date.from.getFullYear() - 1);
    } else {
      date.from.setMonth(date.from.getMonth() - 1);
    }

    this.props.onChange(filters);
  };
}

export const BookList = withBooks(BookListComponent);

const styles = StyleSheet.create(theme => ({
  scrollContainer: {
    paddingTop: 10,
    paddingBottom: 60,
    paddingHorizontal: 16,
  },
  found: {
    fontSize: 18,
    color: theme.colors.textPrimary,
  },
  moreButton: {
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 10,
    backgroundColor: theme.colors.background,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
  },
  buttonText: {
    color: theme.colors.textPrimary,
  },
}));

function bookListQuery(query: Where[]) {
  return database.collections.get<Book>('books').query(...query);
}
