import type { Insets } from 'react-native';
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

export function TouchIcon({
  padding,
  paddingHorizontal,
  paddingVertical,
  paddingLeft,
  onPress,
  onLongPress,
  ...props
}: Props) {
  const style: any = {};

  if (padding) {
    style.padding = padding;
  }

  if (paddingHorizontal) {
    style.paddingHorizontal = paddingHorizontal;
  }

  if (paddingVertical) {
    style.paddingVertical = paddingVertical;
  }

  if (paddingLeft) {
    style.paddingLeft = paddingLeft;
  }

  return (
    <TouchableOpacity style={style} onPress={onPress} onLongPress={onLongPress} hitSlop={hitSlop} disabled={!onPress}>
      <Icon {...props} />
    </TouchableOpacity>
  );
}
