import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { BOOK_STATUSES } from 'types/book-statuses.enum';
import Book from 'store/book';
import { t } from 'services';
import { ModalRoutes, ModalScreenProps } from 'navigation/routes';
import { Dialog } from 'components';
import { BookSelectHeader } from './components/header';
import { BookList } from './components/book-list';
import { StyleSheet } from 'react-native-unistyles';

type Props = ModalScreenProps<ModalRoutes.BookSelect>;

interface State {
  search: string;
  selected: Book;
}

export class BookSelectModal extends React.Component<Props, State> {
  state: State = { search: '', selected: null };

  render() {
    const { search, selected } = this.state;

    return (
      <Dialog testID='bookSelectModal' modalStyle={styles.borderRadius}>
        <BookSelectHeader search={this.state.search} onChange={this.setSearch} />
        <BookList search={search} selected={!!selected && selected.id} onSelect={this.selectBook} />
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

  selectBook = selected => this.setState({ selected });

  updateBook() {
    return this.state.selected.setStatus(BOOK_STATUSES.NOW);
  }

  setSearch = search => this.setState({ search });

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
