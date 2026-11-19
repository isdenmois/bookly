import React from 'react';
import { StyleSheet } from 'react-native-unistyles';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  children: any;
  testID?: string;
  /** Inset the content from the bottom system bar (screens without a tab bar). */
  safeBottom?: boolean;
}

export function Screen({ children, testID, safeBottom }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, safeBottom && { paddingBottom: insets.bottom }]} testID={testID}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
}));
