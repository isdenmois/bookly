import { Text } from 'react-native';

import { render } from '@testing-library/react-native';

import { CollapsibleBookChild } from '../collapsible-book-child';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));

const book = { id: '1', title: 'Дюна', type: 'Роман' };

const renderBook = (props: { initiallyExpanded?: boolean; read?: boolean } = {}) =>
  render(
    <CollapsibleBookChild book={book} icon={null} onPress={() => {}} {...props}>
      <Text>Дочь Дюны</Text>
    </CollapsibleBookChild>,
  );

describe('CollapsibleBookChild', () => {
  it('stays collapsed by default', async () => {
    const view = await renderBook();

    expect(view.queryByText('Дочь Дюны')).toBeNull();
  });

  it('renders its children when initially expanded', async () => {
    const view = await renderBook({ initiallyExpanded: true });

    expect(view.getByText('Дочь Дюны')).toBeTruthy();
  });

  it('marks read works with a star', async () => {
    const view = await renderBook({ read: true });

    expect(view.getByTestId('readStar')).toBeTruthy();
  });

  it('does not mark unread works', async () => {
    const view = await renderBook();

    expect(view.queryByTestId('readStar')).toBeNull();
  });
});
