import React, { memo, useCallback } from 'react';
import { Icon } from 'components';
import { CollapsibleBookChild } from 'entities/book';
import { MainRoutes } from 'navigation/routes';
import { getNavigation } from 'services';
import { ChildBook } from 'types/book-extended';

interface Props {
  book: ChildBook;
}

export const CollapsibleChildren = memo<Props>(({ book }) => {
  const openBook = useCallback(() => getNavigation().push(MainRoutes.Details, { bookId: String(book.id) }), []);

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
