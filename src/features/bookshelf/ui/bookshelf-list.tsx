import { memo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';
import type { ReadableAtom } from 'nanostores';

import { RecyclerList } from '@/components/recycler-list';
import { Text } from '@/components/text';
import { BookThumbnail } from '@/entities/book';
import type { LimitedList } from '@/shared/lib';
import type Book from '@/store/book';

interface Props {
  list: ReadableAtom<LimitedList<Book>>;
  title?: string;
  onViewAllPress?: () => void;
  counterTestId?: string;
}

export const Bookshelf = memo<Props>(({ title, counterTestId, list, onViewAllPress }) => {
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
});

const renderBook = (type: string | number, book: Book) => <BookThumbnail book={book} title='title' />;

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
