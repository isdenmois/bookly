import { useEffect, useState } from 'react';

import _ from 'lodash';

export type State<T> = T & {
  getState(): T;
  set<K extends keyof T>(field: K, value: T[K]): void;
  multiSet(value: Partial<T>): void;
  watch<K extends keyof T>(field: K, callback: WatchCallback<T, K>): () => void;
  watchAll(callback: WatchAllCallback<T>): () => void;
};

type WatchCallback<T, K extends keyof T> = (value: T[K]) => void;
type WatchAllCallback<T> = (field?: keyof T, value?: T[keyof T]) => void;
export type UseValue<T, K extends keyof T> = (field: K, defaultValue?: T[K]) => T[K];

export function createState<T>(initialState: T): [State<T>, UseValue<T, any>] {
  const watchers: Record<keyof T, Function[]> = {} as Record<keyof T, Function[]>;
  const watchersEnabled = true;
  let all: WatchAllCallback<T>[] = [];
  const obj: State<T> = Object.assign({}, initialState, {
    set,
    multiSet,
    watch,
    watchAll,
    getState,
  });

  function watch<K extends keyof T>(field: K, callback: WatchCallback<T, K>) {
    watchers[field] = watchers[field] || [];
    watchers[field].push(callback);

    return () => {
      watchers[field] = watchers[field].filter(c => c !== callback);
    };
  }

  function watchAll(callback: WatchAllCallback<T>) {
    all.push(callback);

    return () => {
      all = all.filter(c => c !== callback);
    };
  }

  function set<K extends keyof T>(field: K, value: T[K]) {
    (obj as T)[field] = value;

    if (watchersEnabled) {
      watchers[field]?.forEach(c => {
        c(value);
      });
      all.forEach(c => {
        c(field, value);
      });
    }
  }

  function getState(): T {
    return _.omit(obj, ['set', 'multiSet', 'watch', 'watchAll', 'getState']) as T;
  }

  function multiSet(value: Partial<T>) {
    Object.assign(obj, value);

    if (watchersEnabled) {
      for (const key in value) {
        const field = key as keyof T;

        watchers[field]?.forEach(c => {
          c(value[field]);
        });
      }
    }
  }

  // biome-ignore lint/correctness/noComponentHookFactories: `createState` is a hook factory, not a component; this hook is only consumed from module scope
  function useValue<K extends keyof T>(field: K, defaultValue?: T[K]): T[K] {
    const [value, setValue] = useState<T[K]>(obj[field] ?? (defaultValue as T[K]));

    useEffect(() => {
      return watch(field, setValue);
    }, [field]);

    return value;
  }

  return [obj, useValue];
}
