import type { FC } from 'react';
import { useState } from 'react';
import { Dimensions, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { Carousel } from '@/components';
import { Text } from '@/components/text';
import { $currentBooks } from '@/entities/book';
import { ModalRoutes } from '@/navigation/routes';
import { openModal } from '@/services';

import { EmptyBook } from './empty-book';
import { NowReadingBook } from './now-reading-book';

const PADDINGS = 32;

export const CurrentBook: FC = () => {
  const books = useStore($currentBooks);
  const width = Dimensions.get('screen').width;
  const [index, setIndex] = useState(0);
  const openBookSelect = () => openModal(ModalRoutes.BookSelect);

  if (!books) return null;
  if (!books.length) return <EmptyBook />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant='body' color='textOnImage' style={styles.title} numberOfLines={1} testID='currentBookTitle'>
          {books[index]?.title}
        </Text>

        <TouchableOpacity style={[styles.addButton, { opacity: books[index] ? 1 : 0 }]} onPress={openBookSelect}>
          <Text color='textSubtle' style={styles.plus}>
            +
          </Text>
        </TouchableOpacity>
      </View>

      <Carousel width={width - PADDINGS} onIndexChange={setIndex}>
        {books.map(book => <NowReadingBook key={book.id} book={book} />).concat(<EmptyBook key='empty' />)}
      </Carousel>
    </View>
  );
};

const styles = StyleSheet.create(theme => ({
  container: {
    padding: 16,
  },
  header: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: theme.fonts.medium,
  },
  addButton: {
    height: 24,
    width: 24,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plus: {
    fontSize: 20,
    lineHeight: 24,
  },
}));
