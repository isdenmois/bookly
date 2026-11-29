import { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { t } from '@/services';
import { useEvent } from '@/utils/use-event';

import { transition as ByAuthorTransition } from '../tabs/by-author.factory';
import { transition as ByMonthTransition } from '../tabs/by-month.factory';
import { transition as ByRatingTransition } from '../tabs/by-rating.factory';
import { transition as ByTypeTransition } from '../tabs/by-type.factory';
import { transition as ByYearTransition } from '../tabs/by-year.factory';
import type { IRow, TabTransition } from '../tabs/shared';

interface Props {
  row: IRow;
  columns: string[];
  flexes: number[];
  type: string;
  year: number;
}

const transitions: Record<string, TabTransition> = {
  MONTH: ByMonthTransition,
  AUTHOR: ByAuthorTransition,
  RATING: ByRatingTransition,
  YEAR: ByYearTransition,
  TYPE: ByTypeTransition,
};

export const Row = memo(({ row, columns, flexes, type, year }: Props) => {
  const enabled = transitions[type].enabled(row, year);
  const go = useEvent(() => transitions[type].go(row, year));
  const Component: any = enabled ? TouchableOpacity : View;

  return (
    <Component style={styles.container} onPress={go}>
      {columns.map((c, i) => {
        const value = row[c as keyof IRow];

        return (
          <Text key={c} style={flexes ? [styles.text, { flex: flexes[i] }] : styles.text}>
            {c === 'name' || value === 'total' ? t(row.key || c) : (value as string | number)}
          </Text>
        );
      })}
    </Component>
  );
});

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    paddingBottom: 15,
  },
  text: {
    color: theme.colors.textPrimary,
    fontSize: 16,
  },
}));
