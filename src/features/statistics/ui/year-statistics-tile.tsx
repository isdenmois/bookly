import type { FC } from 'react';
import { useMemo } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { Text } from '@/components/text';
import { $maxReadCount, $readByCount } from '@/entities/book';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation, t } from '@/services';
import { i18n } from '@/services/i18n';
import { Tile } from '@/shared/ui';

interface Month {
  id: number;
  name: string;
  count: number;
}

export const YearStatisticsTile: FC = () => {
  const readByCount = useStore($readByCount);
  const maxReadCount = useStore($maxReadCount);

  const openStat = () => getNavigation().push(MainRoutes.Stat);

  const monthNames = useMemo(getMonthNames, []);

  const months: Month[] = [];

  for (let id = new Date().getMonth(); id >= 0; id--) {
    months.push({
      id,
      name: monthNames[id],
      count: readByCount.get(id) ?? 0,
    });
  }

  return (
    <View style={styles.row}>
      <Tile title={t('home.statistics')} onTitlePress={openStat}>
        <ScrollView horizontal contentContainerStyle={styles.scroll}>
          <TouchableOpacity onPress={openStat} style={styles.months}>
            {months.map(m => renderMonth(m, maxReadCount))}
          </TouchableOpacity>
        </ScrollView>
      </Tile>
    </View>
  );
};

function renderMonth(month: Month, max: number) {
  const progress = (100 * month.count) / max;
  const quarter = month.id && month.id % 3 === 0;
  // Old Restyle spacing steps: 4 -> 32 px (quarter gap), 2 -> 16 px (month gap).
  const margin = quarter ? 32 : month.id ? 16 : 0;

  return (
    <View key={month.id} style={{ marginRight: margin }}>
      <View style={styles.progress}>
        <View style={[styles.progressValue, { height: progress }]} />

        <Text variant='caption' color='textSubtle' style={styles.text}>
          {month.count}
        </Text>
      </View>

      <Text variant='caption' color='textSubtle' style={styles.monthName}>
        {month.name}
      </Text>
    </View>
  );
}

const MONTHS: Record<string, string[]> = {
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

function getMonthNames(): string[] {
  return MONTHS[i18n.getLocale()] ?? MONTHS.ru;
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: 'row',
  },
  months: {
    flexDirection: 'row',
  },
  progress: {
    position: 'relative',
    borderRadius: 10,
    height: 100,
    width: 24,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceMuted,
  },
  progressValue: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
  },
  text: {
    zIndex: 2,
    marginBottom: 16,
  },
  monthName: {
    marginTop: 8,
  },
  scroll: {
    paddingTop: 16,
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 8,
    zIndex: 2,
  },
}));
