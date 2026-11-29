import { memo } from 'react';
import { Text, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { TouchIcon } from '@/components/touch-icon';
import { getDayNames, getMonthNames } from '@/utils/date';

import { Day } from './day';
import { styles } from './styles';
import type { DayType } from './utils';
import { getMonthDays } from './utils';

interface Props {
  month: number;
  year: number;
  startDate?: Date;
  endDate?: Date;
  minDate?: Date;
  maxDate?: Date;
  disableRange?: boolean;
  onPress: (date: Date) => void;
  prevMonth?: () => void;
  nextMonth?: () => void;
  prevYear?: () => void;
  nextYear?: () => void;
}

export default memo<Props>((props: Props) => {
  const { month, year, minDate, maxDate } = props;
  const { prevYear, nextYear, prevMonth, nextMonth } = props;
  const { theme } = useUnistyles();
  const leftColor = prevMonth ? theme.colors.textPrimary : theme.colors.textDisabled;
  const rightColor = nextMonth ? theme.colors.textPrimary : theme.colors.textDisabled;

  const MONTH_NAMES = getMonthNames();
  const DAY_NAMES = getDayNames();
  const monthName = `${MONTH_NAMES[month]} ${year}`;

  const days = getMonthDays(month, year, props.disableRange ?? false, props.startDate, props.endDate, minDate, maxDate);

  const weeks = [];

  while (days.length) {
    weeks.push(days.splice(0, 7));
  }

  return (
    <View>
      <View style={styles.title}>
        <TouchIcon
          paddingVertical={16}
          name='chevron-left'
          size={20}
          color={leftColor}
          onPress={prevMonth}
          onLongPress={prevYear}
        />
        <Text style={styles.titleText}>{monthName}</Text>
        <TouchIcon
          paddingVertical={16}
          name='chevron-right'
          size={20}
          color={rightColor}
          onPress={nextMonth}
          onLongPress={nextYear}
        />
      </View>

      <WeekDays days={DAY_NAMES} />

      {weeks.map((week: DayType[], index: number) => (
        <View key={String(index)} style={styles.title}>
          {week.map((day: DayType) => (
            <Day key={day.id} item={day} onPress={props.onPress} />
          ))}
        </View>
      ))}
    </View>
  );
});

const WeekDays = memo<{ days: string[] }>(({ days }) => (
  <View style={styles.title}>
    {days.map(day => (
      <View key={day} style={styles.weekColumn}>
        <Text style={styles.weekColumnText}>{day}</Text>
      </View>
    ))}
  </View>
));
