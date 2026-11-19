import React, { FC } from 'react';
import { View } from 'react-native';
import { Thumbnail } from 'components';
import Book from 'store/book';
import { BookExtended } from 'types/book-extended';
import { ThumbnailList } from 'modals/book-editor/components/thumbnail-list';
import { StyleSheet } from 'react-native-unistyles';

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
