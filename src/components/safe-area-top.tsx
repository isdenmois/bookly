import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Pads its children by the status-bar inset; safe for class components.
 * Note: the inset replaces any `paddingTop` in `style` — put extra top spacing
 * on the first child (margin) instead. */
export function SafeAreaTop({ children, style }: Props) {
  const insets = useSafeAreaInsets();

  return <View style={[style, { paddingTop: insets.top }]}>{children}</View>;
}
