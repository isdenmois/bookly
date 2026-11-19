import React from 'react';
import { StyleSheet } from 'react-native-unistyles';
import { TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Text } from 'components/text';

interface Props {
  label: string;
  icon?: any;
  thin?: boolean;
  disabled?: boolean;
  bordered?: boolean;
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle;
  testID?: string;
  textTestID?: string;
  onPress?: () => void;
}

export function Button(props: Props) {
  const { icon, label, thin, disabled, bordered, textStyle } = props;
  const Component: any = disabled ? View : TouchableOpacity;

  return (
    <Component
      testID={props.testID}
      {...(!disabled ? { onPress: props.onPress } : { accessibilityState: { disabled: true } })}
      style={[
        styles.container,
        thin && styles.thin,
        disabled && styles.disabled,
        bordered && styles.bordered,
        props.style,
      ]}
    >
      {!!icon && <View style={thin ? styles.iconThin : styles.icon}>{icon}</View>}
      <Text
        variant='button'
        color={bordered ? 'primary' : 'primaryContrast'}
        style={[styles.text, textStyle]}
        testID={props.textTestID}
      >
        {label}
      </Text>
    </Component>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: theme.radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 10,
  },
  iconThin: {
    marginRight: 6,
  },
  thin: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing['2xl'],
    borderRadius: theme.radii.md,
  },
  disabled: {
    opacity: 0.4,
  },
  bordered: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  text: {
    textAlign: 'center',
  },
}));
