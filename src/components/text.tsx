import type { StyleProp, TextProps, TextStyle } from 'react-native';
import { Text as RNText } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import type { ColorToken } from '@/styles';

export type TextVariant =
  | 'display'
  | 'heading'
  | 'title'
  | 'body'
  | 'bodySm'
  | 'caption'
  | 'captionSm'
  | 'button'
  | 'tile';

export interface Props extends TextProps {
  variant?: TextVariant;
  color?: ColorToken;
  style?: StyleProp<TextStyle>;
}

/**
 * The single text primitive. Typography comes from tokens; per-instance layout
 * still belongs in the file's stylesheet.
 */
export function Text({ variant = 'body', color = 'textPrimary', style, ...props }: Props) {
  const { theme } = useUnistyles();

  return (
    <RNText
      {...props}
      style={[theme.typography[variant], { color: theme.colors[color] }, style] as StyleProp<TextStyle>}
    />
  );
}
