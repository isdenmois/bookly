import { useMemo } from 'react';
import { ScrollView } from 'react-native';

import _ from 'lodash';

import { Tag } from '@/components';
import { formatRating } from '@/components/rating';
import { formatPeriod } from '@/modals/book-filters/components/book-date-filter';
import { settings, t } from '@/services';
import type { BookFilters } from '@/types/book-filters';
import { BOOK_TYPE_NAMES } from '@/types/book-types';

interface Props {
  filters: Partial<BookFilters>;
  onChange: (filters: Partial<BookFilters>) => void;
}

const i = _.identity;

type FilterFormatter = (value: any) => string;

const filterMap: Record<string, FilterFormatter> = {
  year: (y: number) => String(y > 100 ? y : 2000 + y),
  title: i,
  author: (a: { name: string }) => a.name,
  date: formatPeriod,
  rating: formatRating,
  type: (type: string) => BOOK_TYPE_NAMES[type as keyof typeof BOOK_TYPE_NAMES],
  isLiveLib: () => 'LiveLib',
  minYear: () => t('common.fromy', { year: settings.minYear }),
  paper: (p: string) => (p === 'y' ? 'common.paper' : 'common.ebook'),
  audio: (p: string) => (p === 'y' ? 'common.audiobook' : 'common.no-audio'),
  withoutTranslation: (p: string) => (p === 'y' ? 'common.original' : 'common.ru'),
  leave: (p: string) => (p === 'y' ? 'stat.leave' : 'stat.keep'),
  list: (list: { name: string }) => list.name,
  reads: () => 'details.reread',
};

export function BookListFilters({ filters, onChange }: Props) {
  const clears = useMemo(() => createClears(filters, onChange), [filters]);
  const tags = _.map(filters, (value, key) => {
    const format = filterMap[key];

    // biome-ignore lint/suspicious/noArrayIndexKey: keys are filter names (stable), not array indexes
    return format && <Tag key={key} title={format(value)} onPress={clears[key]} icon='times' />;
  }).filter(i);

  if (!tags.length) {
    return null;
  }

  return <ScrollView horizontal>{tags}</ScrollView>;
}

function createClears(filters: Partial<BookFilters>, onChange: (filters: Partial<BookFilters>) => void) {
  const result: Record<string, () => void> = {};

  Object.keys(filters)
    .filter(f => filterMap[f])
    .forEach(f => {
      result[f] = () => onChange(_.omit(filters, [f]));
    });

  return result;
}
