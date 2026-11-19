import React from 'react';
import FA5, { FontAwesome5IconProps } from 'react-native-vector-icons/FontAwesome5';
import type { ColorValue } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import type { ColorToken } from 'styles';

export type ThemedColor = ColorToken | (string & {}) | ColorValue;

export type IconProps = Omit<FontAwesome5IconProps, 'color'> & {
  /** Semantic token (recommended) or a raw colour for third-party values. */
  color?: ThemedColor;
};

function resolveColor(colors: Record<string, unknown>, color?: ThemedColor) {
  if (!color) {
    return undefined;
  }

  const token = colors[color];

  return typeof token === 'string' ? token : color;
}

/** The one icon used across the app. Resolves theme tokens without leaking palette names. */
export function Icon({ color, ...props }: IconProps) {
  const { theme } = useUnistyles();

  return <FA5 {...props} color={resolveColor(theme.colors, color)} />;
}
