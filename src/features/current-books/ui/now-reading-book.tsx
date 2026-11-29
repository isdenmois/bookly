import { TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Thumbnail } from '@/components';
import { Text } from '@/components/text';
import { BookEdge } from '@/entities/book';
import { MainRoutes, ModalRoutes } from '@/navigation/routes';
import { getNavigation, openModal, t } from '@/services';
import type Book from '@/store/book';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';

interface Props {
  book: Book;
}

export function NowReadingBook({ book }: Props) {
  const openChangeStatus = () => openModal(ModalRoutes.ChangeStatus, { book, status: BOOK_STATUSES.READ });
  const openBook = () => getNavigation().push(MainRoutes.Details, { bookId: book.id });

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.thumbnail} onPress={openBook} testID='currentThumbnail'>
        <View style={styles.imageBackground} />
        <Thumbnail
          cache
          style={styles.image}
          width={150}
          height={225}
          title={book.title}
          url={book.thumbnail ?? undefined}
        />

        <BookEdge />
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={openChangeStatus} testID='iFinishedButton'>
        <Text variant='button'>{t('button.ive-finished')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    alignItems: 'center',
    marginTop: 24,
  },
  imageBackground: {
    position: 'absolute',
    width: 130,
    height: 225,
    left: 0,
    top: 0,
    backgroundColor: theme.colors.surfaceCard,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    zIndex: 2,
  },
  thumbnail: {
    flexDirection: 'row',
    width: 166,
    backgroundColor: theme.colors.surfaceCard,
    borderRadius: 20,
  },
  image: {
    borderRadius: 20,
    zIndex: 3,
    elevation: 2,
  },
  button: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 5,
    backgroundColor: theme.colors.surfaceMuted,
  },
}));
