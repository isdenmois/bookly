import { TouchableOpacity } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';

type Props = BottomTabBarButtonProps;

/** Tab bar button with the app's plain opacity fade. Fills the item so the whole tab is tappable. */
export function TabButton({ children, ...props }: Props) {
  return (
    <TouchableOpacity activeOpacity={0.2} {...props} style={[props.style, styles.button]}>
      {children}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
