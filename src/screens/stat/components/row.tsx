import React, { memo, useCallback } from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { t } from 'services';
import { IRow, TabTransition } from '../tabs/shared';
import { transition as ByMonthTransition } from '../tabs/by-month.factory';
import { transition as ByAuthorTransition } from '../tabs/by-author.factory';
import { transition as ByRatingTransition } from '../tabs/by-rating.factory';
import { transition as ByYearTransition } from '../tabs/by-year.factory';
import { transition as ByTypeTransition } from '../tabs/by-type.factory';
import { StyleSheet } from 'react-native-unistyles';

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
  const go = useCallback(() => transitions[type].go(row, year), [row, year]);
  const Component: any = enabled ? TouchableOpacity : View;

  return (
    <Component style={styles.container} onPress={go}>
      {columns.map((c, i) => (
        <Text key={c} style={flexes ? [styles.text, { flex: flexes[i] }] : styles.text}>
          {c === 'name' || row[c] === 'total' ? t(row.key) : row[c]}
        </Text>
      ))}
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
