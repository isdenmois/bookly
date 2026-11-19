import React, { useState, useCallback } from 'react';
import _ from 'lodash';
import { ScrollView } from 'react-native';
import { ModalRoutes, ModalScreenProps } from 'navigation/routes';
import { Dialog, Button } from 'components';
import Book from 'store/book';
import { t } from 'services';
import { TitleEdit } from 'modals/book-editor/components/title-edit';
import { StyleSheet } from 'react-native-unistyles';

type Props = ModalScreenProps<ModalRoutes.BookTitleEdit>;

const TITLE_SEPARATOR = /\s*;\s*/g;

export const BookTitleEditModal = ({ navigation, route }: Props) => {
  const book = route.params.book;
  const [title, setTitle] = useState(book.title);
  const update = useCallback(() => updateTitle(navigation, book, title), [title]);
  const enabled = title && title.trim() !== book.title;
  const onPress = enabled ? update : null;

  return (
    <Dialog style={styles.dialog} title='modal.edit' onApply={onPress}>
      <ScrollView>
        <TitleEdit book={book} title={title} onTitleChange={setTitle} onSubmit={onPress} />
      </ScrollView>

      <Button style={styles.button} label={t('button.apply')} disabled={!enabled} onPress={onPress} />
    </Dialog>
  );
};

function updateTitle(navigation, book: Book, title: string) {
  const search = _.uniq((book.search || '').split(TITLE_SEPARATOR).concat(title)).join(';');

  navigation.goBack();
  book.setData({ title, search });
}

const styles = StyleSheet.create({
  dialog: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  button: {
    marginTop: 20,
  },
});
