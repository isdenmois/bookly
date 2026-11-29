import { memo, useState } from 'react';
import { TextInput } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Q } from '@nozbe/watermelondb';
import _ from 'lodash';

import { t } from '@/services';
import { database } from '@/store';
import type Author from '@/store/author';
import type { BOOK_STATUSES } from '@/types/book-statuses.enum';
import { useEvent } from '@/utils/use-event';
import { useObservable } from '@/utils/use-observable';

import { useFormState } from '../book-filters.form';
import { EditableListItem } from './editable-list-item';

interface Props {
  status: BOOK_STATUSES;
}

function getAuthorList([status]: [BOOK_STATUSES]) {
  const queries = [
    Q.experimentalNestedJoin('book_authors', 'books'),
    Q.on('book_authors', Q.on('books', 'status', status)),
    Q.sortBy('name'),
  ];
  const authors = database.collections.get<Author>('authors');

  return authors.query(...queries).observe();
}

export const BookAuthorFilter = memo(({ status }: Props) => {
  let authors = useObservable(getAuthorList, [], [status]);
  const [name, setName] = useState('');
  const [author, setFilter] = useFormState('author');

  const setAuthor = useEvent((id: string) => {
    const author = _.find(authors, { id }) || null;

    setFilter(author ? _.pick(author, ['id', 'name']) : undefined);
    setName('');
  });

  if (name) {
    const toSearch = name.toLowerCase();

    authors = authors.filter(a => a.name.toLowerCase().includes(toSearch));
  }
  const { theme } = useUnistyles();
  const placeholderTextColor = theme.colors.textSecondary;

  return (
    <EditableListItem title='author' fields={authors} labelKey='name' value={author?.id} onChange={setAuthor} clearable>
      <TextInput
        style={styles.input}
        placeholderTextColor={placeholderTextColor}
        onChangeText={setName}
        value={name}
        placeholder={t('common.search').toLowerCase()}
      />
    </EditableListItem>
  );
});

const styles = StyleSheet.create(theme => ({
  input: {
    flex: 1,
    textAlign: 'right',
    fontSize: 16,
    color: theme.colors.textPrimary,
    padding: 0,
    paddingRight: 5,
    paddingVertical: 15,
  },
}));
