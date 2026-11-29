import { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import { $readBookCountThisYear } from '@/entities/book';
import { t } from '@/services';
import { useEvent } from '@/utils/use-event';

import { HeaderRow } from './components/header-row';
import { Row } from './components/row';
import { StatGroups } from './components/stat-groups';
import { YearSelection } from './components/year-selection';
import { ByAuthor } from './tabs/by-author.factory';
import { ByMonth } from './tabs/by-month.factory';
import { ByRating } from './tabs/by-rating.factory';
import { ByType } from './tabs/by-type.factory';
import { ByYear } from './tabs/by-year.factory';
import type { IRow, Sort, StatBook, StatTab } from './tabs/shared';
import { byYear, CURRENT_YEAR, TABS } from './tabs/shared';

const STAT_GROUPS: Record<string, StatTab> = {
  MONTH: ByMonth,
  AUTHOR: ByAuthor,
  RATING: ByRating,
  YEAR: ByYear,
  TYPE: ByType,
};

interface Props {
  books: StatBook[];
  minYear: number;
}

export function Stat({ books, minYear }: Props) {
  const { type, year, sort, setType, setYear, setSort } = useStatParams();
  let rows = useRows(books, minYear, type, year);
  rows = useSort(rows, sort);

  const group = STAT_GROUPS[type];

  return (
    <>
      <View>
        <StatGroups type={type} onChange={setType} />
        {!group.allYears && <YearSelection year={year} minYear={minYear} onChange={setYear} />}
        <HeaderRow
          columns={group.header}
          fields={group.columns}
          flexes={group.flexes}
          sort={sort ?? undefined}
          onSort={setSort}
        />
      </View>

      <FlatList
        style={styles.body}
        contentContainerStyle={styles.bodyContainer}
        data={rows}
        renderItem={({ item }) => (
          <Row row={item} columns={group.columns} flexes={group.flexes} type={type} year={year} />
        )}
        ListEmptyComponent={<Text>{t('empty')}</Text>}
      />
    </>
  );
}

function useStatParams() {
  const [type, setTypeRaw] = useState(TABS.MONTH);
  const [year, setYearRaw] = useState($readBookCountThisYear.get() > 0 ? CURRENT_YEAR : CURRENT_YEAR - 1);
  const [sort, setSortRaw] = useState<Sort | null>(null);

  const setType = useEvent((value: string) => {
    setTypeRaw(value);
    setSortRaw(null);
  });

  const setYear = useEvent((value: number) => {
    setYearRaw(value);
    setSortRaw(null);
  });

  const setSort = useEvent((field: string) => {
    setSortRaw(current => {
      if (current === null || current.field !== field) {
        return { field, asc: true };
      }

      return { field, asc: !current.asc };
    });
  });

  return { type, year, sort, setType, setYear, setSort };
}

function useRows(books: StatBook[], minYear: number, type: string, year: number) {
  const rows = useMemo(() => {
    const group = STAT_GROUPS[type];
    let items = books;

    if (!group.allYears && year) {
      items = books.filter(byYear(year));
    }

    return group.factory(items, year);
  }, [books, type, year]);

  return rows;
}

function useSort<T extends IRow>(list: T[], sort: Sort | null): T[] {
  if (sort && list?.length) {
    const totalRow: T[] = [];

    if (list[list.length - 1].id === 'total') {
      totalRow.push(list[list.length - 1]);
      list = list.slice(0, -1);
    }

    return _.orderBy(list, sort.field, sort.asc ? 'asc' : 'desc').concat(totalRow);
  }

  return list;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  spinner: {
    marginTop: 40,
  },
  body: {
    marginTop: 15,
  },
  bodyContainer: {
    paddingHorizontal: 15,
  },
});
