import type { Ref } from 'react';
import { memo } from 'react';
import type { ViewInstance } from 'react-native';

import { useStore } from '@nanostores/react';

import { Checkbox } from '@/components';
import { CollapsibleBookChild } from '@/entities/book';
import type { ChildBook } from '@/types/book-extended';

import { $readIds, $selected, onSelect } from '../model';

interface Props {
  book: ChildBook;
  expandedIds?: ReadonlySet<string>;
  targetId?: string;
  targetRef?: Ref<ViewInstance>;
  onTargetLayout?: () => void;
}

export const CollapsibleSelectableChildren = memo<Props>(
  ({ book, expandedIds, targetId, targetRef, onTargetLayout }) => {
    const bookId = book.id || book.title;
    const selected = useStore($selected, { keys: [bookId] });
    const readIds = useStore($readIds);
    const toggle = () => onSelect(bookId);
    const isSelected = selected[bookId];
    const isTarget = bookId === targetId;

    return (
      <CollapsibleBookChild
        book={book}
        icon={<Checkbox value={isSelected} onValueChange={toggle} />}
        onPress={toggle}
        read={readIds.has(bookId)}
        initiallyExpanded={expandedIds?.has(bookId)}
        rowRef={isTarget ? targetRef : undefined}
        onRowLayout={isTarget ? onTargetLayout : undefined}
      >
        {book.children?.map(c => (
          <CollapsibleSelectableChildren
            key={c.id || c.title}
            book={c}
            expandedIds={expandedIds}
            targetId={targetId}
            targetRef={targetRef}
            onTargetLayout={onTargetLayout}
          />
        ))}
      </CollapsibleBookChild>
    );
  },
);
