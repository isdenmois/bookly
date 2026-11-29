import { memo, useMemo } from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { t } from '@/services';
import { getCurrentYear } from '@/utils/date';

interface Props {
  minYear: number;
  year: number;
  onChange: (year: number) => void;
}

export const YearSelection = memo(({ minYear, year, onChange }: Props) => {
  const years = useMemo(() => createYears(minYear), [minYear]);

  return (
    <ScrollView
      horizontal
      style={styles.container}
      contentContainerStyle={styles.scroll}
      showsHorizontalScrollIndicator={false}
    >
      <Text style={styles.label}>{t('year')}:</Text>

      {years.map(y => (
        <TouchableOpacity
          key={y}
          style={[styles.year, y === year && styles.selected]}
          onPress={y === year ? undefined : () => onChange(y)}
        >
          <Text style={[styles.text, y === year && styles.textSelected]}>{y || t('all')}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
});

function createYears(min: number) {
  const result = [0];
  for (let year = getCurrentYear(); year >= min; year--) {
    result.push(year);
  }

  return result;
}

const styles = StyleSheet.create(theme => ({
  container: {
    marginTop: 15,
    marginHorizontal: 15,
  },
  scroll: {
    flexDirection: 'row',
    paddingBottom: 5,
  },
  label: {
    fontSize: 18,
    color: theme.colors.textPrimary,
    marginRight: 20,
    paddingVertical: 2,
  },
  year: {
    paddingHorizontal: 5,
    marginHorizontal: 2,
  },
  selected: {
    borderRadius: 15,
    backgroundColor: theme.colors.primary,
  },
  text: {
    fontSize: 18,
    color: theme.colors.textPrimary,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  textSelected: {
    color: theme.colors.textInverse,
  },
}));
