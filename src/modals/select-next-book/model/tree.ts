import type { ChildBook } from '@/types/book-extended';

/**
 * Walks a children tree and returns the ids of the nodes above `targetId`,
 * top-down. Returns `null` when the target is not in this tree, so callers can
 * tell "not found" from "direct child" (empty path).
 */
export const findAncestorIds = (books: ChildBook[], targetId: string, ancestors: string[] = []): string[] | null => {
  for (const book of books) {
    if (book.id === targetId) {
      return ancestors;
    }

    if (book.children?.length) {
      const found = findAncestorIds(book.children, targetId, [...ancestors, book.id]);

      if (found) {
        return found;
      }
    }
  }

  return null;
};
