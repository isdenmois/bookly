import type React from 'react';
import { memo, useMemo } from 'react';
import { Clipboard, ImageBackground, Text, ToastAndroid, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { ReadButton, Thumbnail } from '@/components';
import { getAvatarBgColor } from '@/components/avatar';
import { withBook } from '@/components/book-item';
import { CoordinatorPinned } from '@/components/coordinator/coordinator-header';
import { getThumbnailUrl } from '@/components/thumbnail';
import { MainRoutes, ModalRoutes } from '@/navigation/routes';
import { openInTelegram } from '@/screens/book-select/book-selector';
import { getNavigation, openModal, t } from '@/services';
import type { LiveLibBook } from '@/services/api/livelib/book';
import type Book from '@/store/book';
import type { BookExtended } from '@/types/book-extended';
import { useEvent } from '@/utils/use-event';

import { BookDetailsHeader } from './book-details-header';

interface Props {
  book: Book & BookExtended & LiveLibBook;
}

const MARGIN = 30;

export const BookMainInfo = memo<Props>(
  withBook(({ book }: Props) => {
    const Background: any = book.thumbnail ? ThumbnailBackground : AvatarBackground;
    const bookTitle = book.title || book.originalTitle;

    return (
      <>
        <Background bookTitle={bookTitle} book={book}>
          <View style={styles.darkOverlay} testID={`details${book.id}`}>
            <Header bookTitle={bookTitle} bookId={book.id} testID />
            <BookAuthor book={book} />
            {!book.thumbnail && <SecondaryData book={book} />}
          </View>
        </Background>

        {!!book.thumbnail && <SecondaryWithThumbnailData book={book} />}

        <CoordinatorPinned>
          <Background bookTitle={bookTitle} book={book}>
            <View style={styles.darkOverlay}>
              <Header bookTitle={bookTitle} bookId={book.id} />
            </View>
          </Background>
        </CoordinatorPinned>
      </>
    );
  }),
);

function AvatarBackground({ children, bookTitle }: { children: React.ReactNode; bookTitle: string }) {
  const style = useMemo(() => ({ backgroundColor: getAvatarBgColor(bookTitle) }), [bookTitle]);

  return <View style={style}>{children}</View>;
}

function ThumbnailBackground({
  children,
  book,
}: {
  children: React.ReactNode;
  book: Book & BookExtended & LiveLibBook;
}) {
  return (
    <ImageBackground
      style={styles.imageBackground}
      blurRadius={1.5}
      source={{ uri: getThumbnailUrl(book.thumbnail || '') }}
    >
      {children}
    </ImageBackground>
  );
}

function Header({ bookTitle, bookId, testID }: { bookTitle: string; bookId: string; testID?: boolean }) {
  const copyBookTitle = () => {
    Clipboard.setString(bookTitle);
    ToastAndroid.show(t('details.copied'), ToastAndroid.SHORT);
  };
  const openTelegram = () => openInTelegram(bookTitle);

  return (
    <BookDetailsHeader bookId={bookId} testID={testID}>
      <TouchableOpacity style={styles.titleWrapper} onPress={openTelegram} onLongPress={copyBookTitle}>
        <Text style={styles.title}>{bookTitle}</Text>
      </TouchableOpacity>
    </BookDetailsHeader>
  );
}

function BookAuthor({ book }: { book: Book & BookExtended & LiveLibBook }) {
  const searchAuthor = () => getNavigation().push(MainRoutes.Search, { query: book.author });

  return (
    <View style={book.thumbnail ? styles.thumbnailPlaceholder : null}>
      <Text style={styles.author} onPress={searchAuthor}>
        {book.author}
      </Text>
    </View>
  );
}

function SecondaryData({ book }: { book: Book & BookExtended & LiveLibBook }) {
  const openChangeStatus = useEvent(() => openModal(ModalRoutes.ChangeStatus, { book }));

  return (
    <View style={styles.status}>
      <ReadButton
        ratingStyle={styles.whiteRating}
        openChangeStatus={openChangeStatus}
        status={book.status}
        rating={book.rating}
        testID='detailsStatusButton'
      />
    </View>
  );
}

function SecondaryWithThumbnailData({ book }: { book: Book & BookExtended & LiveLibBook }) {
  const openChangeStatus = useEvent(() => openModal(ModalRoutes.ChangeStatus, { book }));
  const openChangeThumbnail = () => {
    if (book.id.startsWith('l_')) {
      return ToastAndroid.show('Возможность доступна только для FantLab книг', ToastAndroid.SHORT);
    }

    if (!book.status) {
      return ToastAndroid.show(t('details.should-add'), ToastAndroid.SHORT);
    }

    if (book.editionCount <= 1) {
      return ToastAndroid.show('Недостаточно изданий для выбора', ToastAndroid.SHORT);
    }

    openModal(ModalRoutes.ThumbnailSelect, { book });
  };

  return (
    <View style={styles.mainInformationContainer}>
      <View style={styles.secondaryBlock}>
        <View style={styles.ratingButton}>
          <ReadButton
            ratingStyle={styles.blackRating}
            openChangeStatus={openChangeStatus}
            status={book.status}
            rating={book.rating}
          />
        </View>

        {!!book.publishing && <Text style={styles.secondary}>{book.publishing}</Text>}
        {!!book.genre && <Text style={styles.secondary}>{book.genre}</Text>}
        {!!book.year && (
          <Text style={styles.secondary}>
            {book.avgRating ? `${book.avgRating}, ` : ''}
            {book.year}
          </Text>
        )}
        {!book.year && !!book.avgRating && <Text style={styles.secondary}>{book.avgRating}</Text>}
      </View>

      <TouchableOpacity onPress={openChangeThumbnail} style={styles.thumbnailContainer}>
        <Thumbnail style={styles.thumbnail} width={120} height={180} url={book.thumbnail ?? undefined} cache />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  scroll: {
    flex: 1,
  },
  container: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  collapsible: {
    backgroundColor: theme.colors.background,
    overflow: 'hidden',
  },
  tabbar: {
    overflow: 'hidden',
    paddingBottom: 2,
    zIndex: 5,
    backgroundColor: theme.colors.background,
  },
  imageBackground: {
    width: '100%',
  },
  darkOverlay: {
    backgroundColor: theme.colors.overlay,
    paddingBottom: 10,
  },
  mainInformationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginTop: 5,
  },
  ratingButton: {
    alignSelf: 'flex-start',
  },
  thumbnailContainer: {
    transform: [{ translateY: -40 }],
    marginBottom: -40,
  },
  thumbnail: {
    marginLeft: MARGIN,
    zIndex: 1,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 5,
    borderColor: theme.colors.background,
    backgroundColor: theme.colors.background,
  },
  titleWrapper: {
    flex: 1,
  },
  title: {
    color: theme.colors.textInverse,
    fontSize: 24,
    lineHeight: 30,
    fontFamily: theme.fonts.medium,
  },
  author: {
    color: theme.colors.textInverse,
    fontSize: 24,
    lineHeight: 26,
    paddingLeft: 52,
    paddingRight: 20,
    fontFamily: theme.fonts.light,
  },
  secondaryBlock: {
    flex: 1,
  },
  secondary: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    marginTop: 15,
    lineHeight: 20,
  },
  thumbnailPlaceholder: {
    paddingRight: 120,
  },
  status: {
    paddingLeft: 52,
    alignSelf: 'flex-start',
  },
  blackRating: {
    color: theme.colors.textPrimary,
    fontSize: 18,
  },
  whiteRating: {
    color: theme.colors.textInverse,
    fontSize: 18,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
}));
