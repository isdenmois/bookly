import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import withObservables from '@nozbe/with-observables';
import { of } from 'rxjs';

import { Icon } from '@/components/icon';
import { Thumbnail } from '@/components/thumbnail';
import { MainRoutes, ModalRoutes } from '@/navigation/routes';
import { getNavigation, openModal } from '@/services';
import type Book from '@/store/book';
import type { BookData } from '@/store/book';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';
import { formatDate } from '@/utils/date';

const NEXT_STATUSES = {
  [BOOK_STATUSES.WISH]: BOOK_STATUSES.NOW,
  [BOOK_STATUSES.NOW]: BOOK_STATUSES.READ,
  [BOOK_STATUSES.READ]: BOOK_STATUSES.READ,
};

const STATUS_ICONS = {
  [BOOK_STATUSES.WISH]: 'bookmark',
  [BOOK_STATUSES.NOW]: 'bookmark',
  [BOOK_STATUSES.READ]: 'flag',
};

const STATUS_COLORS = {
  bookmark: 'primary',
  flag: 'accent',
  star: 'accent',
} as const;

interface Props {
  book: Book;
  nextStatus?: BOOK_STATUSES;
  cacheThumbnail?: boolean;
  fantlabId?: string;
  extra?: Partial<BookData>;
}

export const withBook: Function = withObservables(['book'], ({ book }: Props) => ({
  book: 'observe' in book ? book : of(book),
}));

@withBook
export class BookItem extends React.Component<Props> {
  get nextStatus() {
    if (this.props.nextStatus) {
      return this.props.nextStatus;
    }

    return NEXT_STATUSES[this.props.book.status] || BOOK_STATUSES.WISH;
  }

  render() {
    const book = this.props.book;
    const nextStatus = this.nextStatus;
    const statusIcon = book.status === BOOK_STATUSES.READ ? 'star' : STATUS_ICONS[nextStatus];
    const cache = this.props.cacheThumbnail;
    const statusColor = STATUS_COLORS[statusIcon as keyof typeof STATUS_COLORS];
    const isSolid = book.status === BOOK_STATUSES.WISH;

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={this.openBook}
        onLongPress={this.openBookActions}
        testID={`bookItem${book.id}`}
      >
        <Thumbnail
          cache={cache}
          style={styles.image}
          width={65}
          height={100}
          title={book.title}
          url={book.thumbnail ?? undefined}
        />

        <View style={styles.details}>
          <Text style={styles.title} numberOfLines={2}>
            {book.title}
          </Text>
          <Text style={styles.author}>{book.author}</Text>
        </View>

        <TouchableOpacity
          style={styles.status}
          onPress={this.openChangeStatusModal}
          testID={`changeStatusButton${book.id}`}
        >
          <View style={styles.icon}>
            <Icon name={statusIcon} size={20} color={statusColor} iconStyle={isSolid ? 'solid' : 'regular'} />
            {book.status === BOOK_STATUSES.READ && <Text style={styles.iconText}>{book.rating}</Text>}
          </View>
          {book.status === BOOK_STATUSES.READ && !!book.date && (
            <Text style={styles.date}>{formatDate(book.date)}</Text>
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  openBook = () => {
    const { book, fantlabId, extra } = this.props;

    getNavigation().push(MainRoutes.Details, { bookId: book.id, fantlabId, extra });
  };

  openBookActions = () => {
    openModal(ModalRoutes.BookActions, { bookId: this.props.book.id });
  };

  openChangeStatusModal = () => {
    const book = this.props.book;
    const status = this.nextStatus;

    openModal(ModalRoutes.ChangeStatus, { book, status });
  };
}
const styles = StyleSheet.create(theme => ({
  image: {
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
  },
  row: {
    marginTop: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 5,
    backgroundColor: theme.colors.surface,
    elevation: 4,
    flex: 1,
  },
  details: {
    paddingLeft: 16,
    paddingVertical: 16,
    flex: 1,
  },
  status: {
    paddingHorizontal: 15,
    justifyContent: 'center',
  },
  icon: {
    borderRadius: 10,
    flexDirection: 'row',
    paddingHorizontal: 5,
    paddingVertical: 5,
    backgroundColor: theme.colors.surface,
  },
  iconText: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    marginLeft: 5,
  },
  title: {
    fontSize: 16,
    color: theme.colors.textPrimary,
  },
  author: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  date: {
    fontSize: 10,
    color: theme.colors.textSecondary,
  },
}));
