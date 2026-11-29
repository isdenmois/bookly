import { memo, useMemo } from 'react';
import type { Insets, ViewStyle } from 'react-native';
import { TouchableOpacity } from 'react-native';

import { Icon, type IconProps } from './icon';

type Props = IconProps & {
  padding?: number;
  paddingHorizontal?: number;
  paddingVertical?: number;
  paddingLeft?: number;
  onPress?: () => void;
};

const hitSlop: Insets = { top: 5, right: 20, bottom: 5, left: 20 };

function TouchIconComponent({
  padding,
  paddingHorizontal,
  paddingVertical,
  paddingLeft,
  onPress,
  onLongPress,
  ...props
}: Props) {
  const style = useMemo<ViewStyle>(
    () => ({ padding, paddingHorizontal, paddingVertical, paddingLeft }),
    [padding, paddingHorizontal, paddingVertical, paddingLeft],
  );

  return (
    <TouchableOpacity style={style} onPress={onPress} onLongPress={onLongPress} hitSlop={hitSlop} disabled={!onPress}>
      <Icon {...props} />
    </TouchableOpacity>
  );
}

export const TouchIcon = memo(TouchIconComponent);
