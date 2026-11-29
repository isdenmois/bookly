import { memo, useMemo } from 'react';
import { Text } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Q } from '@nozbe/watermelondb';

import { t } from '@/services';
import { database } from '@/store';
import type Book from '@/store/book';
import type List from '@/store/list';
import type ListBook from '@/store/list-book';
import { prepareListBooks } from '@/store/list-book';
import { useEvent } from '@/utils/use-event';
import { useObservable, usePromise } from '@/utils/use-observable';

import { ViewLineCheckbox } from './book-details-lines';

interface Props {
  book: Book;
}

interface RowProps {
  id: string;
  title: string;
  value: boolean;
  onToggle: (id: string, value: boolean) => void;
}

function getAllLists() {
  return database.collections.get<List>('lists').query().fetch();
}

function getBookLists([bookId]: [string]) {
  return database.collections.get<ListBook>('list_books').query(Q.where('book_id', bookId)).observe();
}

const ListRow = memo(({ id, title, value, onToggle }: RowProps) => (
  <ViewLineCheckbox title={title} value={value} onToggle={() => onToggle(id, value)} />
));

export function BookLists({ book }: Props): any {
  const lists = usePromise(getAllLists, [], []);
  const bookLists = useObservable(getBookLists, [], [book.id]);
  const set = useMemo(() => new Set(bookLists.map(l => l.list.id)), [bookLists]);

  const toggle = useEvent((listId: string, value: boolean) => {
    database.write(() => {
      if (value) {
        return bookLists.find(l => l.list.id === listId)!.markAsDeleted();
      }

      return database.batch(prepareListBooks(database, book.id, [listId]));
    });
  });

  return (
    <>
      <Text style={styles.title}>{t('headers.lists').toUpperCase()}</Text>

      {lists.map(list => (
        <ListRow key={list.id} id={list.id} title={list.name} value={set.has(list.id)} onToggle={toggle} />
      ))}
    </>
  );
}

const styles = StyleSheet.create(theme => ({
  title: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginBottom: 10,
  },
}));
