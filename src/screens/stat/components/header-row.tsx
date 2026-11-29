import { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '@/components/icon';
import { t } from '@/services';

import type { Sort } from '../tabs/shared';

interface Props {
  columns: string[];
  fields: string[];
  flexes?: number[];
  sort?: Sort;
  onSort: (field: string) => void;
}

export const HeaderRow = memo(({ columns, fields, flexes, sort, onSort }: Props) => {
  return (
    <View style={styles.container}>
      {columns.map((c, i) => (
        <TouchableOpacity key={c} style={flexes && { flex: flexes[i] }} onPress={() => onSort(fields[i])}>
          <Text key={c} style={styles.text}>
            {t(c)}
            {!!sort && sort.field === fields[i] && (
              <Icon style={styles.icon} name={sort.asc ? 'sort-alpha-down' : 'sort-alpha-up'} />
            )}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
});

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    marginTop: 20,
    marginHorizontal: 15,
  },
  text: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontFamily: theme.fonts.medium,
  },
  icon: {
    fontSize: 14,
  },
}));
