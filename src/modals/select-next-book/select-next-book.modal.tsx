import type { FC } from 'react';
import { Suspense } from 'react';
import { ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { Button, Dialog } from '@/components';
import { ActivityIndicator } from '@/components/activity-indicator';
import { Text } from '@/components/text';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { api, t } from '@/services';
import { useApi } from '@/shared/lib/fetcher';

import { BookChildrenSelect } from './components/book-children-select';
import { SelectedLists } from './components/selected-lists';
import { $bookAddingInProgress, $hasSelected, addSelectedBooks } from './model';

type Props = ModalScreenProps<ModalRoutes.SelectNextBook>;

export const SelectNextBook: FC<Props> = ({ route, navigation }) => {
  const bookId = route.params.bookId;
  const { loading, data: book, error } = useApi(api.book, { bookId }, [bookId]);
  const hasSelected = useStore($hasSelected);
  const bookAddingInProgress = useStore($bookAddingInProgress);
  const addBooks = () => addSelectedBooks(() => navigation.goBack());

  return (
    <Dialog
      style={styles.dialog}
      title='settings.selectNextBook'
      onApply={hasSelected && !bookAddingInProgress ? addBooks : undefined}
    >
      {(loading || bookAddingInProgress) && <ActivityIndicator />}
      {!!error && <Text color='danger'>{error}</Text>}

      {!bookAddingInProgress && !!book && (
        <Suspense fallback={<ActivityIndicator />}>
          <ScrollView>
            {book.parent.map(parent => (
              <BookChildrenSelect key={parent.id} bookId={parent.id} />
            ))}
          </ScrollView>

          <SelectedLists />
        </Suspense>
      )}

      {!bookAddingInProgress && (
        <Button style={styles.button} label={t('button.add')} disabled={!hasSelected} onPress={addBooks} />
      )}
    </Dialog>
  );
};

const styles = StyleSheet.create({
  dialog: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  button: {
    marginTop: 20,
  },
});
