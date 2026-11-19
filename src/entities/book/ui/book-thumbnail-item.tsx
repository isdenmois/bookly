import React, { FC } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from 'components/text';
import { Thumbnail } from 'components';
import { getNavigation } from 'services';
import { MainRoutes } from 'navigation/routes';
import Book from 'store/book';
import { formatDate } from 'utils/date';

interface Props {
  book: Book;
  title: 'date' | 'title';
}

export const BookThumbnail: FC<Props> = ({ book, title }) => {
  const text = title === 'title' ? book.title : formatDate(book.date);

  return (
    <TouchableOpacity
      onPress={() => getNavigation().push(MainRoutes.Details, { bookId: book.id })}
      testID={'readBook' + book.id}
    >
      <Thumbnail cache style={styles.thumbnail} width={80} height={120} title={book.title} url={book.thumbnail} />

      <View style={styles.caption}>
        <Text variant='caption'>{text}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  thumbnail: {
    borderRadius: 10,
  },
  caption: {
    marginRight: 16,
    marginTop: 8,
    alignItems: 'center',
  },
});
