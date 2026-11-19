import React, { memo } from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { t } from 'services';
import { Sort } from '../tabs/shared';
import { StyleSheet } from 'react-native-unistyles';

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
