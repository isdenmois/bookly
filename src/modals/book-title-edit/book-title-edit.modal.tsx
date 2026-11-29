import { useState } from 'react';
import { ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import { Button, Dialog } from '@/components';
import { TitleEdit } from '@/modals/book-editor/components/title-edit';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { t } from '@/services';
import type Book from '@/store/book';
import { useEvent } from '@/utils/use-event';

type Props = ModalScreenProps<ModalRoutes.BookTitleEdit>;

const TITLE_SEPARATOR = /\s*;\s*/g;

export const BookTitleEditModal = ({ navigation, route }: Props) => {
  const book = route.params.book;
  const [title, setTitle] = useState(book.title);
  const update = useEvent(() => updateTitle(navigation, book, title));
  const enabled = title && title.trim() !== book.title;
  const onPress = enabled ? update : undefined;

  return (
    <Dialog style={styles.dialog} title='modal.edit' onApply={onPress}>
      <ScrollView>
        <TitleEdit book={book} title={title} onTitleChange={setTitle} onSubmit={onPress} />
      </ScrollView>

      <Button style={styles.button} label={t('button.apply')} disabled={!enabled} onPress={onPress} />
    </Dialog>
  );
};

function updateTitle(navigation: { goBack: () => void }, book: Book, title: string) {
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
