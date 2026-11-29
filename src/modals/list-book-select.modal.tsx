import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Q } from '@nozbe/watermelondb';
import _ from 'lodash';

import { Dialog } from '@/components';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { database, t } from '@/services';
import { dbAction } from '@/services/db';
import type ListBook from '@/store/list-book';
import { prepareAddBooks, prepareRemoveBooks } from '@/store/list-book';

import { BookList } from './book-select/components/book-list';
import { BookSelectHeader } from './book-select/components/header';

type Props = ModalScreenProps<ModalRoutes.ListBookSelect>;

interface State {
  search: string;
  selected: Set<string>;
  initialSelected: string[];
}

export class ListBookSelectModal extends React.Component<Props, State> {
  state: State = { search: '', selected: new Set(), initialSelected: [] };

  render() {
    const { search, selected } = this.state;

    return (
      <Dialog testID='bookSelectModal' modalStyle={styles.borderRadius}>
        <BookSelectHeader search={this.state.search} onChange={this.setSearch} />
        <BookList search={search} selected={selected} onSelect={this.selectBook} onUnselect={this.unSelectBook} />

        <TouchableOpacity
          style={[styles.button, styles.borderRadius]}
          onPress={this.setBookSelected}
          testID='doSelectBook'
        >
          <Text style={styles.text}>{t('button.apply')}</Text>
        </TouchableOpacity>
      </Dialog>
    );
  }

  async componentDidMount() {
    const listId = this.props.route.params.listId;
    const listBooks = database.collections.get<ListBook>('list_books');

    const models = await listBooks.query(Q.where('list_id', listId)).fetch();
    const selected = models.map(m => m.book.id) as string[];

    this.setState({ initialSelected: selected, selected: new Set(selected) });
  }

  isSelected = (id: string) => this.state.selected.has(id);

  selectBook = (id: string) => {
    this.state.selected.add(id);
    this.setState({ selected: new Set(this.state.selected) });
  };

  unSelectBook = (id: string) => {
    this.state.selected.delete(id);
    this.setState({ selected: new Set(this.state.selected) });
  };

  @dbAction async updateBooks() {
    const listId = this.props.route.params.listId;
    const selected = Array.from(this.state.selected);
    const toAdd = _.difference(selected, this.state.initialSelected);
    const toRemove = _.difference(this.state.initialSelected, selected);

    return database.batch(
      ...prepareAddBooks(database, listId, toAdd),
      ...(await prepareRemoveBooks(database, listId, toRemove)),
    );
  }

  setSearch = (search: string) => this.setState({ search });

  setBookSelected = () => {
    this.updateBooks();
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
