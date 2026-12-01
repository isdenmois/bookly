import type { Ref } from 'react';
import { memo } from 'react';
import type { ViewInstance } from 'react-native';

import { Icon } from '@/components/icon';
import { CollapsibleBookChild } from '@/entities/book';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation } from '@/services';
import type { ChildBook } from '@/types/book-extended';
import { useEvent } from '@/utils/use-event';

interface Props {
  book: ChildBook;
  expandedIds?: ReadonlySet<string>;
  targetId?: string;
  targetRef?: Ref<ViewInstance>;
}

export const CollapsibleChildren = memo<Props>(({ book, expandedIds, targetId, targetRef }) => {
  const openBook = useEvent(() => getNavigation().push(MainRoutes.Details, { bookId: String(book.id) }));
  const bookId = book.id || book.title;
  const isTarget = bookId === targetId;

  return (
    <CollapsibleBookChild
      book={book}
      icon={<Icon name='chevron-right' size={18} color='textSecondary' />}
      onPress={openBook}
      initiallyExpanded={expandedIds?.has(bookId)}
      rowRef={isTarget ? targetRef : undefined}
    >
      {book.children?.map(c => (
        <CollapsibleChildren
          key={c.id || c.title}
          book={c}
          expandedIds={expandedIds}
          targetId={targetId}
          targetRef={targetRef}
        />
      ))}
    </CollapsibleBookChild>
  );
});
