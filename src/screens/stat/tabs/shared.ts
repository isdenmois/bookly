import _ from 'lodash';

import { MainRoutes } from '@/navigation/routes';
import { getNavigation } from '@/services';
import { getCurrentYear } from '@/utils/date';

export const TABS = {
  MONTH: 'MONTH',
  AUTHOR: 'AUTHOR',
  RATING: 'RATING',
  YEAR: 'YEAR',
  TYPE: 'TYPE',
};

export interface StatTab {
  header: string[];
  columns: string[];
  flexes: number[];
  factory(books: StatBook[], year?: number): IRow[];
  allYears?: boolean;
}

export interface TabTransition {
  enabled(row: IRow, year: number): boolean;
  go(row: IRow, year: number): void;
}

export interface StatBook {
  id: string;
  year: number;
  month: number;
  date: Date;
  rating: number;
  paper: boolean;
  audio: boolean;
  withoutTranslation: boolean;
  leave: boolean;
  authors: string[];
  isRead: boolean;
}

export interface BookItems {
  books: StatBook[];
  minYear: number;
}

export interface IRow {
  id: number | string;
  count: number;
  d?: number;
  key?: string;
  items?: StatBook[];
}

export const CURRENT_YEAR = getCurrentYear();

export function byYear(year: number) {
  const start = new Date(year, 0, 1, 0, 0, 0);
  const end = new Date(year, 11, 31, 23, 59, 59);

  return (book: StatBook) => book.date >= start && book.date <= end;
}

export function round(n: number) {
  return Math.round(n * 10) / 10;
}

export function dayOfYear() {
  const start = new Date(CURRENT_YEAR, 0, 0).getTime();
  const diff = Date.now() - start;
  const oneDay = 1000 * 60 * 60 * 24;

  return Math.floor(diff / oneDay);
}

export function mapBooks(items: any[]): BookItems {
  let minYear = CURRENT_YEAR;
  const reads = _.flatMap(items, item =>
    item.reads.map((read: any) => ({ ..._.pick(item, ['date', 'id', 'author']), ...read, isRead: true })),
  );

  const books = items.concat(reads).map(b => {
    const year = b.date.getFullYear();
    const month = b.date.getMonth();
    const authors = b.author ? b.author.split(', ') : [];

    if (year < minYear) {
      minYear = year;
    }

    return {
      year,
      month,
      authors,
      id: b.id,
      rating: b.rating,
      date: b.date,
      paper: b.paper,
      audio: b.audio,
      withoutTranslation: b.withoutTranslation,
      leave: b.leave,
      isRead: b.isRead,
    };
  });

  return { books, minYear };
}

export function notTotal(row: IRow) {
  return row.id !== 'total';
}

export function openRead(filters: Record<string, any>, year: number | false) {
  if (year) {
    filters.year = year;
  } else if (year !== false) {
    filters.minYear = true;
  }

  getNavigation().push(MainRoutes.ReadList, { filters, sort: { field: 'date', desc: false }, readonly: true });
}

export type Sort = { field: string; asc: boolean };

export function withReads(row: IRow, filters: Record<string, any>) {
  const reads = (row.items || []).filter(book => book.isRead).map(book => book.id);

  if (reads.length) {
    filters.reads = reads;
  }

  return filters;
}
