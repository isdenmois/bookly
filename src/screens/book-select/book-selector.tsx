import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Query } from '@nozbe/watermelondb';
import type { Where } from '@nozbe/watermelondb/QueryDescription';
import withObservables from '@nozbe/with-observables';
import _ from 'lodash';

import { Button, Thumbnail } from '@/components';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation, t } from '@/services';
import { database } from '@/store';
import type Book from '@/store/book';
import { useEvent } from '@/utils/use-event';

interface Props {
  query: Where[];
  openFilters: () => void;
  books?: Book[];
}

export function openInTelegram(text: string) {
  Linking.openURL(`booksearch://${text}`);
}

function BookSelectorComponent({ books, openFilters }: Props) {
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [books]);
  const list = useMemo(() => generate(books), [books]);
  const more = useEvent(() => setIndex(index < list.length - 1 ? index + 1 : 0));
  const openTelegram = useEvent(() => openInTelegram(list[index].title));
  const openBook = useEvent(() => getNavigation().push(MainRoutes.Details, { bookId: list[index].id }));

  if (!list?.[index]) {
    return (
      <View style={styles.container}>
        <View style={styles.book}>
          <Text style={styles.empty}>Ничего не найдено</Text>
        </View>

        <Button label='Изменить фильтры' onPress={openFilters} />
      </View>
    );
  }

  const book = list[index];

  return (
    <View style={styles.container}>
      <View style={styles.book}>
        <TouchableOpacity onPress={openBook}>
          <Thumbnail
            style={styles.thumbnail}
            width={230}
            height={370}
            auto='width'
            title={book.title}
            url={book.thumbnail ?? undefined}
            cache
          />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {book.title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {book.author}
        </Text>
      </View>

      <View style={styles.buttons}>
        <Button label={t('button.book-search')} onPress={openTelegram} />
        <Button style={styles.more} label={t('button.more')} onPress={more} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  book: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    borderRadius: 10,
  },
  title: {
    fontSize: 20,
    color: theme.colors.textPrimary,
    marginTop: 20,
    fontFamily: theme.fonts.medium,
  },
  author: {
    fontSize: 20,
    color: theme.colors.textPrimary,
    marginTop: 10,
    fontFamily: theme.fonts.light,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
  },
  more: {
    width: 167,
  },
  empty: {
    fontSize: 24,
    color: theme.colors.textMuted,
  },
}));

const withBooks = withObservables<Props, { books: Query<Book> }>(['query'], ({ query }) => ({
  books: database.collections.get<Book>('books').query(...query),
}));

export const BookSelector = withBooks(React.memo(BookSelectorComponent));

function generate(books: Book[] = []) {
  return _.shuffle(books);
}
