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
const getKey = (params: unknown) => JSON.stringify(params);

const getFromCache = (api: Function, params: unknown): unknown => {
  const cached = suspenseCache.get(api) || new Map();

  return cached.get(getKey(params));
};

const setCache = (api: Function, params: unknown, value: unknown) => {
  if (!suspenseCache.has(api)) {
    suspenseCache.set(api, new Map());
  }

  suspenseCache.get(api)?.set(getKey(params), value);
};

const getInitialState = <T>(cached: unknown): ApiState<T> => {
  if (cached === $error) {
    return { status: 'error', data: "Can't fetch api" };
  }
  if (cached) {
    return { status: 'success', data: cached as T };
  }

  return initialState;
};

export function useSuspendApi<T = {}, P = {}>(api: (props: P) => Promise<T>, params: P, deps: any[]): T {
  const cached = getFromCache(api, params);
  const [state, dispatch] = useReducer(
    reducer as (state: ApiState<T>, action: ApiAction<T>) => ApiState<T>,
    getInitialState<T>(cached),
  );
  const { promise, resolve } = createDeffered();

  useEffect(() => {
    dispatch({ type: 'loading' });

    api(params)
      .then(
        value => {
          dispatch({ type: 'success', value });
          setCache(api, params, value);
          return value;
        },
        e => {
          dispatch({ type: 'error', error: e?.message || e?.toString() });
          setCache(api, params, $error);
          return $error;
        },
      )
      .then(resolve);
  }, deps);

  if (!cached && state.status === 'loading') {
    throw promise;
  }

  if (state.status === 'error') {
    throw state.data;
  }

  return state.data as T;
}

const createDeffered = () => {
  let resolve: (value: unknown) => void;
  const promise = new Promise<unknown>(r => (resolve = r));

  return { promise, resolve: resolve! };
};

interface ApiResult<T> {
  loading: boolean;
  data?: T | null;
  error: string | null;
}
