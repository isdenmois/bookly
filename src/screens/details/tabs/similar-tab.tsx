import { memo, useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Fetcher, Thumbnail } from '@/components';
import { MainRoutes } from '@/navigation/routes';
import { api, getNavigation } from '@/services';
import type { BookSimilar } from '@/services/api/fantlab/similar';
import type Book from '@/store/book';
import type { BookExtended } from '@/types/book-extended';

interface Props {
  book: Book & BookExtended;
}

export const SimilarTab = memo<Props>(({ book }) => {
  const openBook = (similar: BookSimilar) => {
    getNavigation().push(MainRoutes.Details, { bookId: String(similar.id) });
  };

  const renderBook = useCallback((similar: BookSimilar, index: number) => {
    const style = index === 0 ? styles.firstRow : styles.row;

    return (
      <TouchableOpacity key={similar.id} onPress={() => openBook(similar)} style={style}>
        <Thumbnail title={similar.title} url={similar.thumbnail} width={50} height={80} />

        <View style={styles.info}>
          <Text style={styles.title}>{similar.title}</Text>
          <Text style={styles.author}>{similar.author}</Text>
        </View>
      </TouchableOpacity>
    );
  }, []);

  return (
    <View style={styles.container}>
      <Fetcher bookId={book.id} api={api.similar} emptyText='Похожие книги не найдены'>
        {renderBook}
      </Fetcher>
    </View>
  );
});

const styles = StyleSheet.create(theme => ({
  container: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  firstRow: {
    flexDirection: 'row',
    paddingBottom: 10,
  },
  info: {
    marginLeft: 10,
    flex: 1,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 18,
  },
  author: {
    color: theme.colors.textSecondary,
    fontSize: 18,
    fontFamily: theme.fonts.light,
  },
}));
