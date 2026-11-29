import type { SwitchProps } from 'react-native';
import { Switch } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

export function Checkbox({ value, onValueChange, ...props }: SwitchProps) {
  const { theme } = useUnistyles();

  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      thumbColor={!value ? theme.colors.textMuted : theme.colors.primary}
      trackColor={{ false: theme.colors.surfaceAlt, true: theme.colors.surfaceAlt }}
      {...props}
    />
  );
}
