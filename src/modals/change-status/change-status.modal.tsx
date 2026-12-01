import React from 'react';
import { Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Q } from '@nozbe/watermelondb';
import _ from 'lodash';

import {
  Button,
  Checkbox,
  DateTimePicker,
  Dialog,
  Icon,
  ListItem,
  RatingSelect,
  Switcher,
  TouchIcon,
} from '@/components';
import type { ModalScreenProps } from '@/navigation/routes';
import { ModalRoutes } from '@/navigation/routes';
import { api, settings, t } from '@/services';
import { dbAction } from '@/services/db';
import { database } from '@/store';
import type Book from '@/store/book';
import type { BookCreateData, BookData } from '@/store/book';
import { createBook, READ_FIELDS } from '@/store/book';
import type ListBook from '@/store/list-book';
import { prepareListBooks, prepareRemove } from '@/store/list-book';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';
import { formatDate } from '@/utils/date';

import { AddToList } from './add-to-list';

const PRIMARY_BOOK_FIELDS = ['id', 'title', 'author', 'authors', 'thumbnail', 'type', 'search', 'paper'];

type Props = ModalScreenProps<ModalRoutes.ChangeStatus>;

interface State {
  date: Date;
  rating: number;
  status: BOOK_STATUSES;
  audio: boolean | null;
  withoutTranslation: boolean | null;
  leave: boolean | null;
  paper: boolean | null;
  statusEditable: boolean;
  dateEditable: boolean;
  initialLists: string[];
  lists: Set<string>;
  reread: boolean;
  inProgress: boolean;
}

let defaultDate: Date;

export class ChangeStatusModal extends React.Component<Props, State> {
  state: State = {
    date: this.defaultDate,
    rating: this.props.route.params.book.rating || 0,
    status: this.defaultStatus,
    audio: this.props.route.params.book.audio,
    withoutTranslation: this.props.route.params.book.withoutTranslation,
    leave: this.props.route.params.book.leave,
    paper: this.props.route.params.book.paper,
    statusEditable: true,
    dateEditable: false,
    initialLists: [],
    lists: new Set<string>(),
    reread: false,
    inProgress: false,
  };

  statusMap = {
    [BOOK_STATUSES.WISH]: t('button.wish'),
    [BOOK_STATUSES.NOW]: t('button.current'),
    [BOOK_STATUSES.READ]: t('button.read'),
  };
  statusOptions = [
    { key: BOOK_STATUSES.WISH, title: t('button.wish') },
    { key: BOOK_STATUSES.NOW, title: t('button.reading') },
    { key: BOOK_STATUSES.READ, title: t('button.read') },
  ];

  get isFantlab() {
    return !this.props.route.params.book.id.startsWith('l_');
  }

  get isCreation() {
    const book = this.props.route.params.book;

    return !book.collection;
  }

  get defaultDate() {
    const book: Book = this.props.route.params.book;

    if (book.status === BOOK_STATUSES.READ) {
      return book.date ?? new Date();
    }

    if (settings.saveDateInChangeStatus) {
      return defaultDate || new Date();
    }

    return new Date();
  }

  get defaultStatus() {
    return this.props.route.params.status || this.props.route.params.book.status || BOOK_STATUSES.WISH;
  }

  get disabled() {
    if (this.state.inProgress) {
      return true;
    }

    if (this.state.status === BOOK_STATUSES.READ) {
      return !this.state.rating;
    }

    return false;
  }

  async componentDidMount() {
    if (this.isCreation) return;
    const listBooks = database.collections.get<ListBook>('list_books');
    const listModels = await listBooks.query(Q.where('book_id', this.props.route.params.book.id)).fetch();
    const lists = listModels.map(list => list.list.id);

    this.setState({ initialLists: lists, lists: new Set(lists) });
  }

  render() {
    const { book } = this.props.route.params;
    const { status, statusEditable } = this.state;
    const hasRead = !this.isCreation && book.status === BOOK_STATUSES.READ;

    return (
      <Dialog testID='changeStatusModal' style={styles.dialog}>
        <View style={styles.header}>
          <TouchIcon name='arrow-left' style={styles.icon} size={20} color='textPrimary' onPress={this.onBack} />
          <Text style={styles.title} numberOfLines={1}>
            {book.title}
          </Text>
        </View>

        <View style={styles.list}>
          <ListItem
            rowStyle={styles.row}
            onPress={!statusEditable ? this.toggleStatus : undefined}
            icon={<Icon name='book-reader' style={styles.icon} size={20} color='textPrimary' />}
            border={!statusEditable}
            value={this.statusMap[status]}
          >
            {statusEditable && (
              <Switcher style={styles.switcher} options={this.statusOptions} value={status} onChange={this.setStatus} />
            )}
          </ListItem>

          {status === BOOK_STATUSES.READ && (
            <ListItem
              rowStyle={styles.row}
              onPress={this.showDatePicker}
              icon={<Icon name='calendar-alt' style={styles.icon} size={20} color='textPrimary' iconStyle='regular' />}
              value={formatDate(this.state.date)}
            />
          )}

          {status === BOOK_STATUSES.READ && (
            <>
              <ListItem
                rowStyle={styles.row}
                icon={<Icon name='star' style={styles.icon} size={20} color='textPrimary' iconStyle='regular' />}
              >
                <RatingSelect value={this.state.rating} onChange={this.setRating} />
              </ListItem>

              {settings.audio && (
                <ListItem
                  rowStyle={styles.row}
                  label={t('common.audiobook')}
                  icon={<Icon name='headphones' style={styles.icon} size={20} color='textPrimary' />}
                  onPress={this.toggleAudio}
                >
                  <Checkbox value={!!this.state.audio} onValueChange={this.toggleAudio} />
                </ListItem>
              )}

              {settings.withoutTranslation && (
                <ListItem
                  rowStyle={styles.row}
                  label={t('common.original')}
                  icon={<Icon name='language' style={styles.icon} size={20} color='textPrimary' />}
                  onPress={this.toggleWithoutTranslation}
                >
                  <Checkbox value={!!this.state.withoutTranslation} onValueChange={this.toggleWithoutTranslation} />
                </ListItem>
              )}

              {settings.paper && !book.paper && (
                <ListItem
                  rowStyle={styles.row}
                  label={t('details.has-paper')}
                  icon={<Icon name='book' style={styles.icon} size={20} color='textPrimary' />}
                  onPress={this.togglePaper}
                >
                  <Checkbox value={!!this.state.paper} onValueChange={this.togglePaper} />
                </ListItem>
              )}

              {settings.paper && (book.paper || this.state.paper) && (
                <ListItem
                  rowStyle={styles.row}
                  label={t('details.leave')}
                  icon={<Icon name='ban' style={styles.icon} size={20} color='textPrimary' />}
                  onPress={this.toggleLeave}
                >
                  <Checkbox value={!!this.state.leave} onValueChange={this.toggleLeave} />
                </ListItem>
              )}

              {hasRead && (
                <ListItem
                  rowStyle={styles.row}
                  label={t('details.reread')}
                  icon={<Icon name='redo' style={styles.icon} size={20} color='textPrimary' />}
                  onPress={this.toggleReread}
                >
                  <Checkbox value={this.state.reread} onValueChange={this.toggleReread} />
                </ListItem>
              )}
            </>
          )}

          {status === BOOK_STATUSES.WISH && <AddToList bookLists={this.state.lists} onChange={this.setLists} />}
        </View>

        {status === BOOK_STATUSES.READ && (
          <DateTimePicker
            isVisible={this.state.dateEditable}
            date={this.state.date}
            onConfirm={this.setDate}
            onCancel={this.closeDatePicker}
          />
        )}

        <Button
          testID='applyButton'
          disabled={this.disabled}
          label={t('button.apply')}
          style={styles.button}
          textStyle={styles.buttonText}
          onPress={this.save}
          bordered
        />
      </Dialog>
    );
  }

  onBack = () => this.props.navigation.goBack();

  toggleStatus = () => this.setState({ statusEditable: true });
  showDatePicker = () => this.setState({ dateEditable: true });
  closeDatePicker = () => this.setState({ dateEditable: false });

  setRating = (rating: number) => this.setState({ rating });
  setDate = (date: Date) => this.setState({ date, dateEditable: false });
  setStatus = (status: BOOK_STATUSES) => this.setState({ status, statusEditable: false });
  toggleAudio = () => this.setState({ audio: !this.state.audio });
  toggleWithoutTranslation = () => this.setState({ withoutTranslation: !this.state.withoutTranslation });
  toggleLeave = () => this.setState({ leave: !this.state.leave });
  togglePaper = () => this.setState({ paper: !this.state.paper });
  toggleReread = () => {
    const reread = !this.state.reread;

    this.setState({ reread, date: reread ? new Date() : this.defaultDate });
  };
  setLists = (lists: Set<string>) => this.setState({ lists });

  fillData(data: Partial<BookData> = {}) {
    const { status, rating, date, withoutTranslation, audio, leave, paper } = this.state;

    data.status = status;
    data.rating = rating;
    data.audio = audio;
    data.withoutTranslation = withoutTranslation;
    data.paper = paper;
    data.leave = leave;
    data.date = date;
    date.setHours(12, 0, 0, 0);

    return data;
  }

  getLists() {
    if (this.state.status !== BOOK_STATUSES.WISH) return [];

    return Array.from(this.state.lists);
  }

  @dbAction async updateBook() {
    const book = this.props.route.params.book;
    const data: Partial<BookData> = this.fillData();
    const lists = this.getLists();
    const toAddLists = _.difference(lists, this.state.initialLists);
    const toRemoveLists = _.difference(this.state.initialLists, lists);

    if (this.state.reread) {
      data.reads = [_.pick(book, READ_FIELDS)].concat(book.reads);
    }

    return database.batch(
      book.prepareUpdate(() => Object.assign(book, data)),
      ...prepareListBooks(database, book.id, toAddLists),
      ...(await prepareRemove(database, book.id, toRemoveLists)),
    );
  }

  @dbAction createBook() {
    const book = _.pick(this.props.route.params.book, PRIMARY_BOOK_FIELDS) as BookCreateData;

    this.fillData(book);

    return createBook(database, book, this.getLists());
  }

  save = async () => {
    defaultDate = this.state.date;

    if (this.isCreation) {
      this.createBook();
    } else {
      this.updateBook();
    }

    if (this.isFantlab && this.state.status === BOOK_STATUSES.READ && settings.withFantlab) {
      this.setState({ inProgress: true });
      try {
        await api.markWork(this.props.route.params.book.id, this.state.rating);
      } catch (e) {
        console.log(e);
      }
    }

    if (settings.selectNextBook && this.isFantlab && this.state.status === BOOK_STATUSES.READ) {
      this.setState({ inProgress: true });

      try {
        const hasParents = await this.checkBookForParents();

        if (hasParents) {
          this.props.navigation.replace(ModalRoutes.SelectNextBook, { bookId: this.props.route.params.book.id });
          return;
        }
      } catch (e) {
        console.log(e);
      }

      this.setState({ inProgress: false });
    }

    this.props.navigation.goBack();
  };

  async checkBookForParents() {
    const book = this.props.route.params.book;
    const bookData = await api.book({ bookId: book.id });

    return !!bookData.parent?.length;
  }
}

const styles = StyleSheet.create(theme => ({
  dialog: {
    paddingHorizontal: 25,
    paddingVertical: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 20,
    alignSelf: 'center',
    flex: 1,
    marginLeft: 20,
    fontFamily: theme.fonts.medium,
  },
  list: {
    marginTop: 15,
  },
  button: {
    marginTop: 20,
  },
  buttonText: {
    flex: 1,
  },
  row: {
    paddingLeft: 5,
    justifyContent: 'space-between',
  },
  icon: {
    minWidth: 25,
  },
  switcher: {
    marginTop: 14,
    marginBottom: 10,
  },
}));
