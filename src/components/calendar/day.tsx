import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { styles } from './styles';
import type { DayType } from './utils';

interface Props {
  onPress: (date: Date) => void;
  item: DayType;
}

export const Day = React.memo<Props>(
  (props: Props) => {
    const {
      item: { date, isVisible, isActive, isStartDate, isEndDate },
    } = props;

    const Cmp: any = isVisible ? TouchableOpacity : View;

    const containerStyle = [
      styles.container,
      !isVisible && styles.dayContainer,
      isActive ? styles.activeDayContainer : {},
      isStartDate ? styles.startDate : {},
      isEndDate ? styles.endDate : {},
    ];
    const textStyle = isVisible ? [styles.dayText, isActive ? styles.activeDayText : {}] : [styles.disabledText];

    return (
      <Cmp style={containerStyle} onPress={() => props.onPress(props.item.date)}>
        <Text style={textStyle}>{date.getDate()}</Text>
      </Cmp>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.item.isActive === nextProps.item.isActive &&
      prevProps.item.isVisible === nextProps.item.isVisible &&
      prevProps.item.isStartDate === nextProps.item.isStartDate &&
      prevProps.item.isEndDate === nextProps.item.isEndDate
    );
  },
);
