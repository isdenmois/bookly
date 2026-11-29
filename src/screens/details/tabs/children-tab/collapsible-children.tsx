import { memo } from 'react';

import { Icon } from '@/components';
import { CollapsibleBookChild } from '@/entities/book';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation } from '@/services';
import type { ChildBook } from '@/types/book-extended';
import { useEvent } from '@/utils/use-event';

interface Props {
  book: ChildBook;
}

export const CollapsibleChildren = memo<Props>(({ book }) => {
  const openBook = useEvent(() => getNavigation().push(MainRoutes.Details, { bookId: String(book.id) }));

  return (
    <CollapsibleBookChild
      book={book}
      icon={<Icon name='chevron-right' size={18} color='textSecondary' />}
      onPress={openBook}
    >
      {book.children?.map(c => (
        <CollapsibleChildren key={c.id || c.title} book={c} />
      ))}
    </CollapsibleBookChild>
  );
});
