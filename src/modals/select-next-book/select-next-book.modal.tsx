import type { FC } from 'react';
import { Suspense, useEffect, useRef } from 'react';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { Button, Dialog } from '@/components';
import { ActivityIndicator } from '@/components/activity-indicator';
import { Text } from '@/components/text';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { api, t } from '@/services';
import { useApi } from '@/shared/lib/fetcher';
import { useEvent } from '@/utils/use-event';

import { BookChildrenSelect } from './components/book-children-select';
import { SelectedLists } from './components/selected-lists';
import { $bookAddingInProgress, $hasSelected, $readIdsLoaded, addSelectedBooks, loadReadIds } from './model';

type Props = ModalScreenProps<ModalRoutes.SelectNextBook>;

export const SelectNextBook: FC<Props> = ({ route, navigation }) => {
  const bookId = route.params.bookId;
  const { loading, data: book, error } = useApi(api.book, { bookId }, [bookId]);
  const hasSelected = useStore($hasSelected);
  const bookAddingInProgress = useStore($bookAddingInProgress);
  const readIdsLoaded = useStore($readIdsLoaded);
  const addBooks = () => addSelectedBooks(() => navigation.goBack());

  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<ViewInstance>(null);
  const targetNode = useRef<ViewInstance | null>(null);
  const scrolled = useRef(false);

  useEffect(() => {
    loadReadIds(bookId);
  }, [bookId]);

  const setTargetNode = useEvent((node: ViewInstance | null) => {
    if (node && !targetNode.current) {
      targetNode.current = node;
    }
  });

  const scrollToTarget = useEvent(() => {
    if (scrolled.current) {
      return;
    }

    const target = targetNode.current;
    const content = contentRef.current;

    if (!target || !content) {
      return;
    }

    target.measureLayout(
      content,
      (_x, y) => {
        scrolled.current = true;
        scrollRef.current?.scrollTo({ y, animated: false });
      },
      () => {},
    );
  });

  return (
    <Dialog
      style={styles.dialog}
      title='settings.selectNextBook'
      onApply={hasSelected && !bookAddingInProgress ? addBooks : undefined}
    >
      {(loading || !readIdsLoaded || bookAddingInProgress) && <ActivityIndicator />}
      {!!error && <Text color='danger'>{error}</Text>}

      {!bookAddingInProgress && !!book && readIdsLoaded && (
        <Suspense fallback={<ActivityIndicator />}>
          <ScrollView ref={scrollRef}>
            <View ref={contentRef}>
              {book.parent.map(parent => (
                <BookChildrenSelect
                  key={parent.id}
                  bookId={parent.id}
                  targetId={bookId}
                  targetRef={setTargetNode}
                  onTargetLayout={scrollToTarget}
                />
              ))}
            </View>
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
