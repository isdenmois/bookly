import { Component } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Where } from '@nozbe/watermelondb/QueryDescription';

import { Screen } from '@/components';
import { headerRightButton } from '@/components/screen-header';
import type { MainRoutes, MainScreenProps } from '@/navigation/routes';
import { ModalRoutes } from '@/navigation/routes';
import { createQueryState } from '@/screens/book-list/book-list.service';
import { BookListFilters } from '@/screens/book-list/components/book-list-filters';
import { openModal } from '@/services';
import type { BookFilters, BookSort } from '@/types/book-filters';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';

import { BookSelector } from './book-selector';

type Props = MainScreenProps<MainRoutes.BookSelect>;

const defaultFilters = {
  status: BOOK_STATUSES.WISH,
};

interface State {
  query: Where[];
  sort: BookSort;
  filters: Partial<BookFilters>;
}

const FILTERS_FIELDS: (keyof BookFilters)[] = ['type', 'author', 'paper', 'list'];

export class BookSelectScreen extends Component<Props> {
  state: State = createQueryState(defaultFilters, { field: 'date', desc: true });

  componentDidMount() {
    this.props.navigation.setOptions({
      headerRight: headerRightButton('sliders-h', this.openFilters),
    });
  }

  render() {
    return (
      <Screen safeBottom>
        <View style={styles.filters}>
          <BookListFilters filters={this.state.filters} onChange={this.setFilters} />
        </View>

        <BookSelector query={this.state.query} openFilters={this.openFilters} />
      </Screen>
    );
  }

  setFilters = (filters: Partial<BookFilters>) => this.setState(createQueryState(filters, this.state.sort));

  openFilters = () =>
    openModal(ModalRoutes.BookFilters, {
      setFilters: this.setFilters,
      filterFields: FILTERS_FIELDS,
      filters: this.state.filters,
    });
}

const styles = StyleSheet.create({
  filters: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
});
