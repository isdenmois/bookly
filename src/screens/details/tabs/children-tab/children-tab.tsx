import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { ViewInstance } from 'react-native';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { TABS_HEIGHT, useCoordinator, usePinnedHeight } from '@/components/coordinator/coordinator-context';
import { findAncestorIds } from '@/entities/book';
import type { BookExtended } from '@/types/book-extended';
import { useEvent } from '@/utils/use-event';

import { CollapsibleChildren } from './collapsible-children';

interface Props {
  book: BookExtended;
  targetBookId?: string;
  tab?: string;
}

export const ChildrenTab = memo<Props>(({ book, targetBookId, tab }) => {
  const { getRoot, headerHeight } = useCoordinator();
  const pinnedHeight = usePinnedHeight();
  const targetNode = useRef<ViewInstance | null>(null);
  const scrolled = useRef(false);
  const [targetReady, setTargetReady] = useState(false);

  const expandedIds = useMemo(() => {
    if (!targetBookId) {
      return undefined;
    }

    const ancestors = findAncestorIds(book.children, targetBookId);

    return ancestors ? new Set(ancestors) : undefined;
  }, [book.children, targetBookId]);

  const setTargetNode = useEvent((node: ViewInstance | null) => {
    if (node && !targetNode.current) {
      targetNode.current = node;
      setTargetReady(true);
    }
  });

  const reveal = useEvent(() => {
    if (scrolled.current) {
      return;
    }

    const target = targetNode.current;
    const root = getRoot(tab);

    if (!target || !root) {
      return;
    }

    target.measureLayout(
      root,
      (_x, y) => {
        scrolled.current = true;
        root.scrollTo({ y: Math.max(0, Math.floor(y - pinnedHeight - TABS_HEIGHT)), animated: false });
      },
      () => {},
    );
  });

  // The header is measured after the first layout and its padding reflows the
  // list, so measure only once that height is known and committed.
  useEffect(() => {
    if (!targetReady || headerHeight === 0) {
      return;
    }

    const frame = requestAnimationFrame(reveal);

    return () => cancelAnimationFrame(frame);
  }, [headerHeight, reveal, targetReady]);

  return (
    <View style={styles.container}>
      {book.children.map(childBook => (
        <CollapsibleChildren
          key={childBook.id || childBook.title}
          book={childBook}
          expandedIds={expandedIds}
          targetId={targetBookId}
          targetRef={setTargetNode}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
