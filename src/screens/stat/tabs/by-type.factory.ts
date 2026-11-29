import { t } from '@/services';

import type { IRow, StatBook, StatTab, TabTransition } from './shared';
import { openRead, round, withReads } from './shared';

export interface TypeRow extends IRow {
  rating: number;
  f: any;
}

function ByTypeFactory(books: StatBook[]): TypeRow[] {
  type Accumulator = { r: number; c: number; i: StatBook[] };
  const paper: Accumulator = { r: 0, c: 0, i: [] };
  const ebook: Accumulator = { r: 0, c: 0, i: [] };
  const audio: Accumulator = { r: 0, c: 0, i: [] };
  const withoutTranslation: Accumulator = { r: 0, c: 0, i: [] };
  const keep: Accumulator = { r: 0, c: 0, i: [] };
  const leave: Accumulator = { r: 0, c: 0, i: [] };

  books.forEach(b => {
    if (b.audio) {
      ++audio.c;
      audio.r += b.rating;
      audio.i.push(b);
    } else if (b.paper) {
      ++paper.c;
      paper.r += b.rating;
      paper.i.push(b);
    } else {
      ++ebook.c;
      ebook.r += b.rating;
      ebook.i.push(b);
    }

    if (b.withoutTranslation) {
      ++withoutTranslation.c;
      withoutTranslation.r += b.rating;
      withoutTranslation.i.push(b);
    }

    if (b.paper) {
      if (b.leave) {
        ++leave.c;
        leave.r += b.rating;
        leave.i.push(b);
      } else {
        ++keep.c;
        keep.r += b.rating;
        keep.i.push(b);
      }
    }
  });

  paper.r = round(paper.r / paper.c);
  ebook.r = round(ebook.r / ebook.c);
  audio.r = round(audio.r / audio.c);
  withoutTranslation.r = round(withoutTranslation.r / withoutTranslation.c);
  leave.r = round(leave.r / leave.c);
  keep.r = round(keep.r / keep.c);

  return [
    { id: t('stat.paper'), count: paper.c, rating: paper.r, f: { paper: 'y', audio: 'n' }, items: paper.i },
    { id: t('stat.ebook'), count: ebook.c, rating: ebook.r, f: { paper: 'n', audio: 'n' }, items: ebook.i },
    { id: t('stat.audio'), count: audio.c, rating: audio.r, f: { audio: 'y' }, items: audio.i },
    {
      id: t('stat.eng'),
      count: withoutTranslation.c,
      rating: withoutTranslation.r,
      f: { withoutTranslation: 'y' },
      items: withoutTranslation.i,
    },
    { id: t('stat.keep'), count: leave.c && keep.c, rating: keep.r, f: { leave: 'n', paper: 'y' }, items: keep.i },
    { id: t('stat.leave'), count: leave.c, rating: leave.r, f: { leave: 'y', paper: 'y' }, items: leave.i },
  ].filter(r => r.count > 0);
}

export const transition: TabTransition = {
  enabled: () => true,
  go(row: TypeRow, year) {
    openRead(withReads(row, { ...row.f }), year);
  },
};

export const ByType: StatTab = {
  header: ['stat.type', 'stat.books', 'stat.mark'],
  columns: ['id', 'count', 'rating'],
  flexes: [2, 1, 1],
  factory: ByTypeFactory,
};
