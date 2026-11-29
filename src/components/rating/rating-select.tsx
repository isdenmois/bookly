import { memo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { times } from 'rambdax';

import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { useEvent } from '@/utils/use-event';

const SIZE = 10;

interface Props {
  value: number;
  size?: number;
  style?: StyleProp<ViewStyle>;
  onChange?: (value: number) => void;
}

interface StarProps {
  index: number;
  solid: boolean;
  onSelect: (value: number) => void;
}

const Star = memo(({ index, solid, onSelect }: StarProps) => (
  <Icon
    testID={`star-${index}`}
    style={styles.star}
    name='star'
    size={19}
    iconStyle={solid ? 'solid' : 'regular'}
    onPress={() => onSelect(index + 1)}
  />
));

export const RatingSelect = memo(({ size = SIZE, value, style, onChange }: Props) => {
  const select = useEvent((next: number) => onChange?.(next));

  return (
    <View style={[styles.container, style]}>
      {times(index => <Star key={index} index={index} solid={index < value} onSelect={select} />)(size)}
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
