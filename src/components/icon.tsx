import type { ComponentProps } from 'react';
import { memo } from 'react';
import type { ColorValue, TextProps } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';

import type { ColorToken } from '@/styles';

export type ThemedColor = ColorToken | (string & {}) | ColorValue;

type FontAwesome5Props = ComponentProps<typeof FontAwesome5>;
type SolidProps = Omit<Extract<FontAwesome5Props, { iconStyle: 'solid' }>, 'color' | 'iconStyle'>;
type RegularProps = Omit<Extract<FontAwesome5Props, { iconStyle: 'regular' }>, 'color' | 'iconStyle'>;

export type IconProps = Omit<TextProps, 'color'> & {
  name: string;
  size?: number;
  color?: ThemedColor;
  /** Font weight of the glyph; defaults to `solid`, which is what the app uses everywhere. */
  iconStyle?: 'solid' | 'regular';
};

function resolveColor(colors: Record<string, unknown>, color?: ThemedColor) {
  if (!color) {
    return undefined;
  }

  if (typeof color !== 'string') {
    return color;
  }

  const token = colors[color];

  return typeof token === 'string' ? token : color;
}

function IconComponent({ color, iconStyle = 'solid', ...props }: IconProps) {
  const { theme } = useUnistyles();
  const resolvedColor = resolveColor(theme.colors, color);

  if (iconStyle === 'regular') {
    return <FontAwesome5 iconStyle='regular' {...(props as RegularProps)} color={resolvedColor} />;
  }

  return <FontAwesome5 iconStyle='solid' {...(props as SolidProps)} color={resolvedColor} />;
}

/** The one icon used across the app. Resolves theme tokens without leaking palette names. */
export const Icon = memo(IconComponent);
