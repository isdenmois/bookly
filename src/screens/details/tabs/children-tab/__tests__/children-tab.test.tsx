import { render } from '@testing-library/react-native';

jest.mock('@/components/coordinator/coordinator-context', () => ({
  TABS_HEIGHT: 46,
  useCoordinator: () => ({ getRoot: () => null, headerHeight: 0 }),
  usePinnedHeight: () => 0,
}));

jest.mock('@/services', () => ({
  getNavigation: () => ({ push: jest.fn() }),
}));

jest.mock('@/entities/book', () => ({
  ...jest.requireActual('@/entities/book/model/tree'),
  CollapsibleBookChild: jest.requireActual('@/entities/book/ui/collapsible-book-child').CollapsibleBookChild,
}));

import { ChildrenTab } from '../children-tab';

const tree = [
  {
    id: 'a',
    title: 'Сага',
    type: 'Цикл',
    children: [
      {
        id: 'b',
        title: 'Первая книга',
        type: 'Роман',
        children: [{ id: 'c', title: 'Вторая книга', type: 'Роман' }],
      },
    ],
  },
];

describe('ChildrenTab', () => {
  it('opens the path down to the book the screen was opened from', async () => {
    const view = await render(<ChildrenTab book={{ children: tree } as any} targetBookId='c' />);

    expect(view.getByText('Сага')).toBeTruthy();
    expect(view.getByText('Вторая книга')).toBeTruthy();
  });

  it('leaves the tree collapsed without a target', async () => {
    const view = await render(<ChildrenTab book={{ children: tree } as any} />);

    expect(view.getByText('Сага')).toBeTruthy();
    expect(view.queryByText('Вторая книга')).toBeNull();
  });

  it('leaves the tree collapsed when the target is not in it', async () => {
    const view = await render(<ChildrenTab book={{ children: tree } as any} targetBookId='missing' />);

    expect(view.queryByText('Вторая книга')).toBeNull();
  });
});
