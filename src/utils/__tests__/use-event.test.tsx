import { useLayoutEffect } from 'react';
import { act, create } from 'react-test-renderer';

import { useEvent } from '../use-event';

function ValueComponent({ value, handlers }: { value: number; handlers: Array<() => number> }) {
  handlers.push(useEvent(() => value));

  return null;
}

function RenderThrowComponent({ onError }: { onError: (error: unknown) => void }) {
  const handler = useEvent(() => 1);

  try {
    handler();
  } catch (e) {
    onError(e);
  }

  return null;
}

function Child({ onMount, onCalled }: { onMount: () => number; onCalled: (value: number) => void }) {
  useLayoutEffect(() => {
    onCalled(onMount());
  }, [onMount, onCalled]);

  return null;
}

function Parent({ onCalled }: { onCalled: (value: number) => void }) {
  const handler = useEvent(() => 42);

  return <Child onMount={handler} onCalled={onCalled} />;
}

it('keeps a stable identity and calls the latest handler', async () => {
  const handlers: Array<() => number> = [];

  let tree!: ReturnType<typeof create>;

  await act(async () => {
    tree = create(<ValueComponent value={1} handlers={handlers} />);
  });
  await act(async () => {
    tree.update(<ValueComponent value={2} handlers={handlers} />);
  });

  expect(handlers[0]).toBe(handlers[1]);
  expect(handlers[1]()).toBe(2);
});

it('throws when called during render, before the first commit', async () => {
  let error: unknown;

  await act(async () => {
    create(
      <RenderThrowComponent
        onError={e => {
          error = e;
        }}
      />,
    );
  });

  expect(String(error)).toContain('before the first commit');
});

it('can be called from a child layout effect on mount', async () => {
  let called: number | undefined;

  await act(async () => {
    create(
      <Parent
        onCalled={value => {
          called = value;
        }}
      />,
    );
  });

  expect(called).toBe(42);
});
