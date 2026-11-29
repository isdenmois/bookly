import type { FC } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Thumbnail } from '@/components';
import { ThumbnailList } from '@/modals/book-editor/components/thumbnail-list';
import type Book from '@/store/book';
import type { BookExtended } from '@/types/book-extended';

interface Props {
  book: Book & BookExtended;
  thumbnail: string;
  onThumbnailChange: (thumbnail: string) => void;
}

export const ThumbnailEdit: FC<Props> = ({ book, thumbnail, onThumbnailChange }) => {
  const isLiveLib = book.id.startsWith('l_');

  return (
    <View>
      <View style={styles.thumbnail}>
        <Thumbnail auto='height' width={150} height={200} url={thumbnail} title={book.title} />
      </View>

      {!isLiveLib && <ThumbnailList book={book} selected={thumbnail} onSelect={onThumbnailChange} />}
    </View>
  );
};

const styles = StyleSheet.create({
  thumbnail: {
    justifyContent: 'center',
    flexDirection: 'row',
  },
});
