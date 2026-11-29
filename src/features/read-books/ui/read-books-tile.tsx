import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { RecyclerList } from '@/components/recycler-list';
import { $readBooksByChallenge, BookThumbnail } from '@/entities/book';
import { t } from '@/services';
import { Tile } from '@/shared/ui';
import type Book from '@/store/book';

export function ReadBooksTile() {
  const books = useStore($readBooksByChallenge);

  return (
    <View style={styles.row}>
      <Tile title={t('home.read-this-year')}>
        <View style={styles.list}>
          <RecyclerList
            data={books}
            itemHeight={144}
            itemWidth={96}
            rowRenderer={renderBook}
            isHorizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </Tile>
    </View>
  );
}

const renderBook = (type: string | number, book: Book) => <BookThumbnail book={book} title='date' />;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  list: {
    marginTop: 16,
    height: 144,
  },
});
