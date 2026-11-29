import type { FC } from 'react';
import { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import { Button, Dialog, Fetcher } from '@/components';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { api, t } from '@/services';
import type Book from '@/store/book';
import type { BookExtended } from '@/types/book-extended';
import { useEvent } from '@/utils/use-event';

import { ThumbnailEdit } from './components/thumbnail-edit';
import { TitleEdit } from './components/title-edit';

type Props = ModalScreenProps<ModalRoutes.BookEditor>;

const TITLE_SEPARATOR = /\s*;\s*/g;

export const BookEditorModal: FC<Props> = ({ route, navigation }: Props) => {
  const bookId = route.params.bookId;
  const book = useRef<(Book & BookExtended) | null>(null);

  const [title, setTitle] = useState('');
  const [thumbnail, setThumbnail] = useState('');

  const update = useEvent(() => updateBook(navigation, book.current, title, thumbnail));
  const onLoad = useEvent((b: Book & BookExtended) => {
    book.current = b;
    setTitle(b.title);
    setThumbnail(b.thumbnail ?? '');
  });

  const titleChanged = !!title && title.trim() !== book.current?.title;
  const thumbnailChanged = !!thumbnail && thumbnail !== book.current?.thumbnail;
  const enabled = titleChanged || thumbnailChanged;
  const onPress = enabled ? update : undefined;
  const isLiveLib = bookId.startsWith('l_');
  const API = isLiveLib ? api.lBook : api.book;

  return (
    <Dialog style={styles.dialog} title='modal.edit' onApply={onPress}>
      <Fetcher api={API} bookId={bookId} collection='books' onModelUpdated={onLoad}>
        {book => (
          <ScrollView showsVerticalScrollIndicator={false}>
            <ThumbnailEdit book={book} thumbnail={thumbnail} onThumbnailChange={setThumbnail} />
            <View style={styles.span} />
            <TitleEdit book={book} title={title} onTitleChange={setTitle} onSubmit={onPress} />
          </ScrollView>
        )}
      </Fetcher>

      <Button style={styles.button} label={t('button.apply')} disabled={!enabled} onPress={onPress} />
    </Dialog>
  );
};

function updateBook(navigation: { goBack: () => void }, book: Book | null, title: string, thumbnail: string) {
  if (!book) return;

  const search = _.uniq((book.search || '').split(TITLE_SEPARATOR).concat(title)).join(';');

  book.setData({ title, search, thumbnail });
  navigation.goBack();
}

const styles = StyleSheet.create({
  dialog: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  button: {
    marginTop: 20,
  },
  span: {
    height: 15,
  },
});
