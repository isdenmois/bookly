import { render } from '@testing-library/react-native';

jest.mock('@/services', () => ({ t: (key: string) => key }));
jest.mock('@/components/icon', () => ({ Icon: () => null }));

import { BOOK_STATUSES } from '@/types/book-statuses.enum';

import { ReadButton } from '../read-button';

describe('ReadButton', () => {
  it('renders the rating from props for a read book', async () => {
    const view = await render(<ReadButton openChangeStatus={() => {}} status={BOOK_STATUSES.READ} rating={4} />);

    expect(view.getByText('4 / 10')).toBeTruthy();
  });
});
