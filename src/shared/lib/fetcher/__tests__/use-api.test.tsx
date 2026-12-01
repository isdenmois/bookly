import { Suspense } from 'react';
import { Text } from 'react-native';

import { render } from '@testing-library/react-native';

import { useSuspendApi } from '../use-api';

const Fetched = ({ api, id }: { api: (params: { id: string }) => Promise<{ title: string }>; id: string }) => {
  const book = useSuspendApi(api, { id }, [id]);

  return <Text>{book.title}</Text>;
};

describe('useSuspendApi', () => {
  it('renders the fetched data after the request resolves', async () => {
    const api = jest.fn(async ({ id }: { id: string }) => ({ title: `Book ${id}` }));

    const view = await render(
      <Suspense fallback={<Text>loading</Text>}>
        <Fetched api={api} id='42' />
      </Suspense>,
    );

    expect(await view.findByText('Book 42')).toBeTruthy();
    expect(api).toHaveBeenCalledTimes(1);
  });

  it('does not refetch the same params after the data is cached', async () => {
    const api = jest.fn(async ({ id }: { id: string }) => ({ title: `Cached ${id}` }));

    const first = await render(
      <Suspense fallback={<Text>loading</Text>}>
        <Fetched api={api} id='7' />
      </Suspense>,
    );
    await first.findByText('Cached 7');
    await first.unmount();

    const second = await render(
      <Suspense fallback={<Text>loading</Text>}>
        <Fetched api={api} id='7' />
      </Suspense>,
    );

    expect(second.getByText('Cached 7')).toBeTruthy();
    expect(api).toHaveBeenCalledTimes(1);
  });
});
