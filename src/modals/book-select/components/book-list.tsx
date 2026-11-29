import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Query } from '@nozbe/watermelondb';
import { Q } from '@nozbe/watermelondb';
import type { Clause } from '@nozbe/watermelondb/QueryDescription';
import withObservables from '@nozbe/with-observables';
import { prop, sortBy } from 'rambdax';

import { Icon, ListItem, Thumbnail } from '@/components';
import { database } from '@/store';
import type Book from '@/store/book';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';

interface Props {
  search: string;
  selected?: string | Set<string>;
  books?: Book[];
  onSelect: (book: Book | string) => void;
  onUnselect?: (book: string) => void;
}

const ITEM_HEIGHT = 75;

type OwnProps = Omit<Props, 'books'>;

const withBooks = withObservables<OwnProps, { books: Query<Book> }>(['search'], ({ search }) => ({
  books: database.collections.get<Book>('books').query(...bookListQuery(search)),
}));

class BookListComponent extends React.Component<Props> {
  color!: string;

  sortBooks = sortBy(prop('title'));

  render() {
    this.color = 'primary';

    if (!this.props.books || (Array.isArray(this.props.books) && !this.props.books.length)) {
      return <Text style={styles.emptyText}>Нет книг</Text>;
    }

    const books = this.sortBooks(this.props.books);

    return (
      <FlatList
        style={styles.scroll}
        data={books}
        keyExtractor={b => b.id}
        renderItem={this.renderBookItem}
        getItemLayout={this.getItemLayout}
        extraData={this.props.selected}
      />
    );
  }

  private getItemLayout(data: unknown, index: number) {
    return { length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index };
  }

  renderBookItem = ({ item: book, index }: { item: Book; index: number }) => {
    const selected = this.props.selected;
    const lastIndex = (this.props.books || []).length;
    let isSelected: boolean;

    if (typeof selected === 'object') {
      isSelected = selected.has(book.id);
    } else {
      isSelected = book.id === selected;
    }

    const onPress = () => {
      if (this.props.onUnselect) {
        if (isSelected) {
          this.props.onUnselect(book.id);
        } else {
          this.props.onSelect(book.id);
        }
      } else {
        this.props.onSelect(book);
      }
    };

    return (
      <ListItem
        key={book.id}
        style={styles.listItem}
        icon={this.thumbnail(book)}
        last={index === lastIndex}
        selected={isSelected && <Icon name='check' size={18} color={this.color} />}
        testID={`bookToSelect${book.id}`}
        onPress={onPress}
      >
        <View style={styles.row}>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>{book.author}</Text>
        </View>
      </ListItem>
    );
  };

  thumbnail(book: Book) {
    return (
      <Thumbnail
        style={styles.thumbnail}
        width={60}
        height={60}
        title={book.title}
        url={book.thumbnail ?? undefined}
        cache
      />
    );
  }
}

const styles = StyleSheet.create(theme => ({
  scroll: {
    maxHeight: 400,
  },
  listItem: {
    paddingHorizontal: 15,
  },
  row: {
    flex: 1,
  },
  thumbnail: {
    borderRadius: 5,
  },
  title: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.medium,
  },
  author: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    marginTop: 5,
    fontFamily: theme.fonts.light,
  },
  emptyText: {
    width: '100%',
    textAlign: 'center',
    paddingVertical: 20,
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
}));

function bookListQuery(search: string): Clause[] {
  const status = Q.where('status', BOOK_STATUSES.WISH);
  const searchClause = booksSearchFilter(search);

  return searchClause ? [searchClause, status] : [status];
}

function booksSearchFilter(search: string): Clause | null {
  if (!search) {
    return null;
  }

  return Q.or(Q.where('search', Q.like(`%${search}%`)), Q.where('author', Q.like(`%${search}%`)));
}

export const BookList = withBooks(BookListComponent);
