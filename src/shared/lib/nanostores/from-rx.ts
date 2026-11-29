import type { ReadableAtom } from 'nanostores';
import { atom, onMount } from 'nanostores';
import type { Observable } from 'rxjs';

export function fromRx<T>(observable: () => Observable<T>, initialValue: T): ReadableAtom<T>;
export function fromRx<T>(observable: () => Observable<T>): ReadableAtom<T | undefined>;
export function fromRx<T>(observable: () => Observable<T>, initialValue?: T): ReadableAtom<T | undefined> {
  const store = atom<T | undefined>(initialValue);

  onMount(store, () => {
    const s = observable().subscribe(value => {
      store.set(value);
    });
    return () => {
      s.unsubscribe();
    };
  });

  return store;
}
