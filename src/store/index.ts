import type { Model } from '@nozbe/watermelondb';
import { Database } from '@nozbe/watermelondb';
import _ from 'lodash';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

import { IS_E2E } from '@/services/config';
import { patchMethod } from '@/utils/patch-method';

import { adapter } from './adapter';
import Author from './author';
import Book from './book';
import BookAuthor from './book-author';
import List from './list';
import ListBook from './list-book';
import Review from './review';

export const database = new Database({
  adapter,
  modelClasses: [Book, Author, BookAuthor, Review, List, ListBook] as any,
});

const isSyncStatusUpdated = (model: Model & { syncStatus?: string }) =>
  model.syncStatus && model.syncStatus !== 'synced';

const changes = new Subject<boolean>();

let timeout: any = null;
const notify = () => {
  if (timeout) clearTimeout(timeout);

  timeout = setTimeout(() => {
    timeout = null;

    changes.next(true);
  });
};

patchMethod(database, 'batch', (...args: unknown[]) => {
  if (_.flatten(args).some(model => isSyncStatusUpdated(model as Model & { syncStatus?: string }))) {
    notify();
  }
});

export const onChanges = IS_E2E ? changes : changes.asObservable().pipe(debounceTime(1000));
