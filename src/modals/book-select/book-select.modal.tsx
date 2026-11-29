import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Dialog } from '@/components';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { t } from '@/services';
import type Book from '@/store/book';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';

import { BookList } from './components/book-list';
import { BookSelectHeader } from './components/header';

type Props = ModalScreenProps<ModalRoutes.BookSelect>;

interface State {
  search: string;
  selected: Book | null;
}

export class BookSelectModal extends React.Component<Props, State> {
  state: State = { search: '', selected: null };

  render() {
    const { search, selected } = this.state;

    return (
      <Dialog testID='bookSelectModal' modalStyle={styles.borderRadius}>
        <BookSelectHeader search={this.state.search} onChange={this.setSearch} />
        <BookList search={search} selected={selected ? selected.id : undefined} onSelect={this.selectBook} />
        {selected && (
          <TouchableOpacity
            style={[styles.button, styles.borderRadius]}
            onPress={this.setBookSelected}
            testID='doSelectBook'
          >
            <Text style={styles.text}>{t('button.apply')}</Text>
          </TouchableOpacity>
        )}
      </Dialog>
    );
  }

  selectBook = (selected: Book | string) => {
    if (typeof selected !== 'string') {
      this.setState({ selected });
    }
  };

  updateBook() {
    return this.state.selected?.setStatus(BOOK_STATUSES.NOW);
  }

  setSearch = (search: string) => this.setState({ search });

  setBookSelected = () => {
    this.updateBook();
    this.props.navigation.goBack();
  };
}

const styles = StyleSheet.create(theme => ({
  borderRadius: {
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    overflow: 'hidden',
  },
  button: {
    paddingVertical: 20,
    backgroundColor: theme.colors.primary,
  },
  text: {
    color: theme.colors.textInverse,
    fontSize: 18,
    textAlign: 'center',
    fontFamily: theme.fonts.medium,
  },
}));
