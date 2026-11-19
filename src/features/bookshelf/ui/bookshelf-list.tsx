import React, { FC } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { BookThumbnail } from 'entities/book';
import { Text } from 'components/text';
import { ReadableAtom } from 'nanostores';
import { useStore } from '@nanostores/react';

import Book from 'store/book';
import { RecyclerList } from 'components/recycler-list';
import type { LimitedList } from 'shared/lib';

interface Props {
  list: ReadableAtom<LimitedList<Book>>;
  title?: string;
  onViewAllPress?();
  counterTestId?: string;
}

export const Bookshelf: FC<Props> = ({ title, counterTestId, list, onViewAllPress }) => {
  const { items, totalCount } = useStore(list);

  return (
    <>
      {!!title && (
        <View style={styles.header}>
          <Text variant='body'>{title}</Text>

          <TouchableOpacity onPress={onViewAllPress}>
            <Text variant='body' testID={counterTestId}>
              {'View all'}
              {totalCount > 0 ? ` (${totalCount})` : ''}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.list}>
        <RecyclerList
          data={items}
          itemHeight={144}
          itemWidth={96}
          rowRenderer={renderBook}
          isHorizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </>
  );
};

const renderBook = (type, book: Book) => <BookThumbnail book={book} title='title' />;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  list: {
    marginTop: 8,
    height: 144,
  },
});
