import type { ChildBook } from '@/types/book-extended';

import { findAncestorIds } from '../tree';

const book = (id: string, children?: ChildBook[]): ChildBook => ({ id, title: id, type: 'Роман', children });

describe('findAncestorIds', () => {
  it('returns an empty path when the target is a direct child', () => {
    expect(findAncestorIds([book('1'), book('2')], '2')).toEqual([]);
  });

  it('returns every ancestor from the top down for a deeply nested target', () => {
    const tree = [book('a', [book('b', [book('c', [book('d')])])])];

    expect(findAncestorIds(tree, 'd')).toEqual(['a', 'b', 'c']);
  });

  it('returns only the ancestors of the matching branch', () => {
    const tree = [book('a', [book('b'), book('c', [book('d')])])];

    expect(findAncestorIds(tree, 'd')).toEqual(['a', 'c']);
  });

  it('returns null when no book matches', () => {
    expect(findAncestorIds([book('a', [book('b')])], 'z')).toBeNull();
  });

  it('returns null for an empty tree', () => {
    expect(findAncestorIds([], 'a')).toBeNull();
  });
});
