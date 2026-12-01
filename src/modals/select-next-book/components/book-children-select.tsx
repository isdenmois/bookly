import type { FC, Ref } from 'react';
import { useMemo } from 'react';
import type { ViewInstance } from 'react-native';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { findAncestorIds } from '@/entities/book';
import { api } from '@/services';
import { useSuspendApi } from '@/shared/lib/fetcher';

import { CollapsibleSelectableChildren } from './collapsible-selectable-children';

interface Props {
  bookId: string;
  targetId: string;
  targetRef?: Ref<ViewInstance>;
  onTargetLayout?: () => void;
}

export const BookChildrenSelect: FC<Props> = ({ bookId, targetId, targetRef, onTargetLayout }) => {
  const book = useSuspendApi(api.book, { bookId }, [bookId]);
  const expandedIds = useMemo(() => {
    const ancestors = findAncestorIds(book?.children ?? [], targetId);

    return ancestors ? new Set([bookId, ...ancestors]) : undefined;
  }, [book, bookId, targetId]);

  return (
    <View style={styles.container}>
      {!!book && (
        <CollapsibleSelectableChildren
          book={{ ...book, id: bookId, type: book.type ?? '' }}
          expandedIds={expandedIds}
          targetId={targetId}
          targetRef={targetRef}
          onTargetLayout={onTargetLayout}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
