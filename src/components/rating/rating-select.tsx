import React, { memo } from 'react';
import { times } from 'rambdax';
import { View, ViewStyle } from 'react-native';
import { Icon } from 'components/icon';
import { Text } from 'components/text';
import { StyleSheet } from 'react-native-unistyles';

const SIZE = 10;

interface Props {
  value: number;
  size?: number;
  style?: ViewStyle;
  onChange?: (value: number) => void;
}

export const RatingSelect = memo(({ size = SIZE, value, style, onChange }: Props) => {
  return (
    <View style={[styles.container, style]}>
      {times(index => (
        <Icon
          testID={`star-${index}`}
          key={index}
          style={styles.star}
          name='star'
          size={19}
          solid={index < value}
          onPress={() => onChange(index + 1)}
        />
      ))(size)}
      <Text variant='body' style={styles.text}>
        {value}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    color: theme.colors.star,
  },
  text: {
    color: theme.colors.textPrimary,
    marginLeft: 10,
  },
}));
