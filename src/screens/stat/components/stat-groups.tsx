import React, { memo } from 'react';
import { Insets, Text, TouchableOpacity, ScrollView } from 'react-native';
import { t } from 'services';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  type: string;
  onChange: (type: string) => void;
}

const groups = [
  { id: 'MONTH', title: 'stat.by-month' },
  { id: 'AUTHOR', title: 'stat.by-author' },
  { id: 'RATING', title: 'stat.by-mark' },
  { id: 'YEAR', title: 'stat.by-year' },
  { id: 'TYPE', title: 'stat.by-type' },
];
const hitSlop: Insets = { top: 20, right: 20, bottom: 20, left: 20 };

export const StatGroups = memo(({ type, onChange }: Props) => {
  const isSelected = group => group.id === type;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      {groups.map(group => (
        <TouchableOpacity
          key={group.id}
          hitSlop={hitSlop}
          style={styles.group}
          onPress={isSelected(group) ? null : () => onChange(group.id)}
        >
          <Text style={[styles.text, isSelected(group) && styles.selected]}>{t(group.title)}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    borderBottomColor: theme.colors.surfaceAlt,
    borderBottomWidth: 1,
  },
  scroll: {
    flexDirection: 'row',
    paddingTop: 10,
  },
  group: {
    paddingRight: 30,
  },
  selected: {
    borderBottomColor: theme.colors.primary,
    borderBottomWidth: 3,
  },
  text: {
    fontSize: 18,
    paddingBottom: 5,
    color: theme.colors.textPrimary,
  },
}));
