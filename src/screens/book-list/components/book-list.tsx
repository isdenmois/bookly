import React from 'react';
import _ from 'lodash';
import { Text } from 'react-native';
import withObservables from '@nozbe/with-observables';
import { Where } from '@nozbe/watermelondb/QueryDescription';
import { ScrollToTopContext } from 'utils/scroll-to-top';
import { BookSort, BookFilters } from 'types/book-filters';
import { database } from 'store';
import Book from 'store/book';
import { BookItem, Button } from 'components';
import { EmptyResult } from 'components/fetcher';
import { RecyclerList } from 'components/recycler-list';
import { BookListFilters } from './book-list-filters';
import { t } from 'services';
import { daysAmount } from 'utils/date';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  query: Where[];
  sort: BookSort;
  filters: Partial<BookFilters>;
  onChange: (filters: Partial<BookFilters>) => void;
  mode?: string;
  books?: Book[];
  readonly?: boolean;
}

const YEAR = 1000 * 60 * 60 * 24 * daysAmount();

const withBooks: Function = withObservables(['query', 'sort'], ({ query, sort }: Props) => ({
  books: bookListQuery(query).observeWithColumns(sort ? [sort.field] : []),
}));

const ITEM_HEIGHT = 116;

@withBooks
export class BookList extends React.PureComponent<Props> {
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
          {t('common.found')}: {this.props.books.length}
        </Text>
      </>
    );
  }

  private rowRenderer = (type, book) => {
    return <BookItem book={book} cacheThumbnail />;
  };

  private renderFooter = () => {
    if (this.props.readonly) return null;
    const { year, date } = this.props.filters;
    const sort = this.props.sort;

    if ((!date && !year) || sort.field !== 'date' || !sort.desc) {
      return null;
    }

    const label = year || date.to.getTime() - date.from.getTime() > YEAR ? 'Еще год' : 'Еще месяц';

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
    const { year, date } = this.props.filters;
    let filters = this.props.filters;

    if (year) {
      filters = _.omit(filters, ['year']);
      filters.date = { from: new Date(year, 0, 1), to: new Date(year, 11, 31) };
    } else {
      filters = _.clone(filters);
      filters.date = _.clone(date);
    }

    if (year || filters.date.to.getTime() - filters.date.from.getTime() > YEAR) {
      filters.date.from.setFullYear(filters.date.from.getFullYear() - 1);
    } else {
      filters.date.from.setMonth(filters.date.from.getMonth() - 1);
    }

    this.props.onChange(filters);
  };
}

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
  return database.collections.get('books').query(...query);
}
