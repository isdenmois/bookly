import { useEffect, useReducer } from 'react';

type ApiState<T> =
  | { status: 'loading'; data: null }
  | { status: 'error'; data: string }
  | { status: 'success'; data: T };

type ApiAction<T> = { type: 'loading' } | { type: 'error'; error: string } | { type: 'success'; value: T };

const reducer = <T>(state: ApiState<T>, action: ApiAction<T>): ApiState<T> => {
  switch (action.type) {
    case 'loading':
      return { status: 'loading', data: null };
    case 'error':
      return { status: 'error', data: action.error };
    case 'success':
      return { status: 'success', data: action.value };
  }

  return state;
};

const initialState: ApiState<never> = { status: 'loading', data: null };

export function useApi<T = {}, P = {}>(api: (props: P) => Promise<T>, params: P, deps: any[]): ApiResult<T> {
  const [state, dispatch] = useReducer(
    reducer as (state: ApiState<T>, action: ApiAction<T>) => ApiState<T>,
    initialState,
  );

  useEffect(() => {
    dispatch({ type: 'loading' });

    api(params).then(
      value => dispatch({ type: 'success', value }),
      e => dispatch({ type: 'error', error: e?.message || e?.toString() }),
    );
  }, deps);

  return {
    loading: state.status === 'loading',
    error: state.status === 'error' ? state.data : null,
    data: state.status === 'success' ? state.data : null,
  };
}

const $error = Symbol('error');
const suspenseCache = new WeakMap<object, Map<string, unknown>>();
const pendingCache = new WeakMap<object, Map<string, Promise<unknown>>>();
const getKey = (params: unknown) => JSON.stringify(params);

const getFromCache = (api: Function, key: string): unknown => suspenseCache.get(api)?.get(key);

const hasInCache = (api: Function, key: string): boolean => suspenseCache.get(api)?.has(key) ?? false;

const setCache = (api: Function, key: string, value: unknown) => {
  if (!suspenseCache.has(api)) {
    suspenseCache.set(api, new Map());
  }

  suspenseCache.get(api)?.set(key, value);
};

/**
 * Suspense requires the request to start during render: a component that
 * throws before committing never runs its effects, so starting the fetch in
 * `useEffect` would leave it suspended forever. The pending promise is cached
 * so React's render retries share one request.
 */
const load = (api: Function, params: unknown, key: string): Promise<unknown> => {
  const pending = pendingCache.get(api)?.get(key);

  if (pending) {
    return pending;
  }

  if (!pendingCache.has(api)) {
    pendingCache.set(api, new Map());
  }

  const request = api(params).then(
    (value: unknown) => {
      setCache(api, key, value);
      pendingCache.get(api)?.delete(key);

      return value;
    },
    (e: Error) => {
      setCache(api, key, $error);
      pendingCache.get(api)?.delete(key);
      throw e;
    },
  );

  pendingCache.get(api)?.set(key, request);

  return request;
};

export function useSuspendApi<T = {}, P = {}>(api: (props: P) => Promise<T>, params: P, deps: any[]): T {
  const key = getKey(params);

  if (hasInCache(api, key)) {
    const cached = getFromCache(api, key);

    if (cached === $error) {
      throw new Error("Can't fetch api");
    }

    return cached as T;
  }

  throw load(api, params, key);
}

interface ApiResult<T> {
  loading: boolean;
  data?: T | null;
  error: string | null;
}
