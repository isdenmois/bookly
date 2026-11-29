import { Q } from '@nozbe/watermelondb';
import type { Where } from '@nozbe/watermelondb/QueryDescription';
import _ from 'lodash';

import { settings } from '@/services';
import type { BookFilters, BookSort, Interval } from '@/types/book-filters';
import { sanitizeLike } from '@/utils/sanitize';

const HALF_DAY = 12 * 60 * 60 * 1000;

type WhereFn = (value: any) => Where;

const ON_FITLERS: Record<string, WhereFn> = {
  author(author: { id: string }) {
    return Q.on('book_authors', 'author_id', author.id);
  },
  list(list: { id: string }) {
    return Q.on('list_books', 'list_id', list.id);
  },
};

const WHERE_FILTERS: Record<string, WhereFn> = {
  type: whereFilter('type'),
  status: whereFilter('status'),
  year(year: number) {
    if (year < 100) {
      year += 2000;
    }

    const dateFilter = Q.between(new Date(year, 0, 1, 0).getTime(), new Date(year, 11, 31, 23, 59, 59).getTime());

    return Q.where('date', dateFilter);
  },
  date({ from, to }: Interval<Date | number>) {
    from = from instanceof Date ? from : new Date(from);
    to = to instanceof Date ? to : new Date(to);
    const dateFilter = Q.between(from.getTime() - HALF_DAY, to.getTime() + HALF_DAY);

    return Q.where('date', dateFilter);
  },
  rating({ from, to }: Interval<number>) {
    return Q.where('rating', Q.between(from, to));
  },
  title(title: string) {
    return Q.where('search', Q.like(`%${sanitizeLike(title.toLowerCase())}%`));
  },
  isLiveLib() {
    return Q.where('id', Q.like('l_%'));
  },
  minYear() {
    const min = new Date(settings.minYear, 0, 1, 0, 0, 0).getTime();

    return Q.where('date', Q.gte(min));
  },
  paper(value: string) {
    return Q.where('paper', value === 'y' ? true : Q.notEq(true));
  },
  audio(value: string) {
    return Q.where('audio', value === 'y' ? true : Q.notEq(true));
  },
  withoutTranslation(value: string) {
    return Q.where('without_translation', value === 'y' ? true : Q.notEq(true));
  },
  leave(value: string) {
    return Q.where('leave', value === 'y' ? true : Q.notEq(true));
  },
};

export function createQueryState(filters: Partial<BookFilters>, sort: BookSort) {
  const and = buildQueries(WHERE_FILTERS, filters);
  let query: Where[] = [...buildQueries(ON_FITLERS, filters), ...(and.length > 1 ? [Q.and(...and)] : and)];

  if (filters.reads?.length) {
    const reads = filters.reads;

    query = query.map(where => (where.type === 'and' ? Q.or(Q.where('id', Q.oneOf(reads)), where) : where));
  }

  return {
    query,
    sort,
    filters,
  };
}

function buildQueries(filters: Record<string, WhereFn>, values: Partial<BookFilters>): Where[] {
  return _.map(filters, (fn, key) => {
    const value = values[key as keyof BookFilters];

    return value ? fn(value) : null;
  }).filter((where): where is Where => !!where);
}

function whereFilter(field: string): WhereFn {
  return value => Q.where(field, value);
}
