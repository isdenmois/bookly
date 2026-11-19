import React from 'react';
import { ActivityIndicator as Indicator, ActivityIndicatorProps } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import type { ColorToken } from 'styles';

type Props = Omit<ActivityIndicatorProps, 'color'> & { color?: ColorToken | (string & {}) };

/** Theme-aware activity indicator; resolves semantic colour tokens. */
export function ActivityIndicator({ color = 'primary', ...props }: Props) {
  const { theme } = useUnistyles();
  const token = theme.colors[color as ColorToken];

  return <Indicator {...props} color={typeof token === 'string' ? token : color} />;
}
