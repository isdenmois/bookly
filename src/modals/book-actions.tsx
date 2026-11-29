import type { FC } from 'react';

import type { Action } from '@/components/action-sheet';
import { ActionSheet } from '@/components/action-sheet';
import type { ModalScreenProps } from '@/navigation/routes';
import { ModalRoutes } from '@/navigation/routes';
import { openModal } from '@/services';
import { database } from '@/store';
import type Book from '@/store/book';

const ACTIONS: Action[] = [
  { id: 'edit' as const, label: 'modal.edit' },
  { id: 'delete' as const, label: 'details.delete', dangerous: true },
];

const HANDLERS: Record<string, (bookId: string) => unknown> = {
  edit: openBookEditor,
  delete: deleteBook,
};

type Props = ModalScreenProps<ModalRoutes.BookActions>;

export const BookActionsModal: FC<Props> = ({ route }) => {
  const onSelect = (actionId: string) => HANDLERS[actionId](route.params.bookId);

  return <ActionSheet actions={ACTIONS} onSelect={onSelect} />;
};

function openBookEditor(bookId: string) {
  openModal(ModalRoutes.BookEditor, { bookId });
}

async function deleteBook(bookId: string) {
  const book = await database.collections.get<Book>('books').find(bookId);

  await database.write(() => book.markAsDeleted());
}
