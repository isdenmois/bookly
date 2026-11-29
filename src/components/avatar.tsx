import type { StyleProp, ViewStyle } from 'react-native';
import { Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { avatarPalette } from '@/styles/themes';

const CHARS_ONLY = /[a-zA-Zа-яА-Я ]+/g;
const WORDS_SPLIT_REGEX = /[\s"\-',+]+/;

interface Props {
  style?: StyleProp<ViewStyle>;
  width?: number;
  height?: number;
  title?: string;
}

export function Avatar({ style, width, height, title }: Props) {
  return (
    <View style={[styles.container, { width, height }, style, { backgroundColor: getAvatarBgColor(title) }]}>
      <Text style={styles.text}>{getAvatarInitials(title)}</Text>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: theme.colors.textInverse,
    fontWeight: 'bold',
    fontSize: 24,
  },
}));

export function getAvatarInitials(name?: string): string {
  if (name) {
    let words: string[] = name.match(CHARS_ONLY) || [];

    if (!words) {
      return '';
    }

    words = words
      .join('')
      .trim()
      .split(WORDS_SPLIT_REGEX)
      .filter(value => value !== '');

    const lastWord = words.length - 1;

    return words
      .filter((v, i) => i === 0 || i === lastWord)
      .slice(0, 2)
      .map(x => x[0].toUpperCase())
      .join('\u2006');
  }

  return '';
}

export function getAvatarBgColor(name?: string): string {
  if (name) {
    return avatarPalette[
      name
        .split(' ')
        .filter(value => value !== '')
        .map(x => x.charCodeAt(0))
        .reduce((prev, cur) => prev + cur, 0) % avatarPalette.length
    ];
  }

  return avatarPalette[Math.floor(Math.random() * avatarPalette.length)];
}
