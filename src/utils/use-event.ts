import { useCallback, useInsertionEffect, useRef } from 'react';

/**
 * Returns a function with a stable identity that always calls the latest `fn`.
 *
 * Use it for event handlers whose identity is passed to children, so the handler
 * can read fresh props and state without appearing in a dependency array.
 *
 * Do not call the returned function during render or before the first commit.
 * There is nothing to call yet, and after mount a render-phase call would
 * silently see the previous commit's closure; only the first render trips the
 * guard. `useInsertionEffect` refreshes the ref before any layout effect runs,
 * so children may call it from their own layout effects on mount.
 *
 * Not for render props (they run during render) and not for callbacks that must
 * stay reactive dependencies.
 */
export function useEvent<Args extends unknown[], Return>(fn: (...args: Args) => Return): (...args: Args) => Return {
  const ref = useRef<((...args: Args) => Return) | undefined>(undefined);

  useInsertionEffect(() => {
    ref.current = fn;
  });

  return useCallback((...args: Args) => {
    const handler = ref.current;

    if (!handler) {
      throw new Error('useEvent handler was called during render, before the first commit.');
    }

    return handler(...args);
  }, []);
}
