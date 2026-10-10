import React from 'react';
import { Switch, SwitchProps } from 'react-native';
import { useColor } from 'types/colors';

export function Checkbox({ value, onValueChange, ...props }: SwitchProps) {
  const color = useColor();
  const thumbColor = !value ? color.Empty : color.Primary;

  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      thumbColor={thumbColor}
      trackColor={{ false: color.LightBackground, true: color.LightBackground }}
      {...props}
    />
  );
}
