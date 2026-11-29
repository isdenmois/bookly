import type { FC } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { api } from '@/services';
import { useSuspendApi } from '@/shared/lib/fetcher';

import { CollapsibleSelectableChildren } from './collapsible-selectable-children';

interface Props {
  bookId: string;
}

export const BookChildrenSelect: FC<Props> = ({ bookId }) => {
  const book = useSuspendApi(api.book, { bookId }, [bookId]);

  return (
    <View style={styles.container}>
      {!!book && <CollapsibleSelectableChildren book={{ ...book, id: bookId, type: book.type ?? '' }} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
