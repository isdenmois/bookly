import React, { useState, useCallback, useMemo, useEffect } from 'react';
import _ from 'lodash';
import { TouchableOpacity, Text, View, Linking } from 'react-native';
import withObservables from '@nozbe/with-observables';
import { Where } from '@nozbe/watermelondb/QueryDescription';
import { MainRoutes } from 'navigation/routes';
import Book from 'store/book';
import { Button, Thumbnail } from 'components';
import { getNavigation, t } from 'services';
import { database } from 'store';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  query: Where[];
  openFilters: () => void;
  books?: Book[];
}

export function openInTelegram(text) {
  Linking.openURL(`booksearch://${text}`);
}

function BookSelectorComponent({ books, openFilters }: Props) {
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [books]);
  const list = useMemo(() => generate(books), [books]);
  const more = useCallback(() => setIndex(index < list.length - 1 ? index + 1 : 0), [index, list]);
  const openTelegram = useCallback(() => openInTelegram(list[index].title), [list, index]);
  const openBook = useCallback(
    () => getNavigation().push(MainRoutes.Details, { bookId: list[index].id }),
    [list, index],
  );

  if (!list || !list[index]) {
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
            url={book.thumbnail}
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

export const BookSelector = withObservables(['query'], booksQuery)(React.memo(BookSelectorComponent));

function booksQuery({ query }: Props) {
  return {
    books: database.collections.get('books').query(...query),
  };
}

function generate(books: Book[]) {
  return _.shuffle(books);
}
