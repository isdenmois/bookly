import type { FC } from 'react';
import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { UnistylesRuntime, useUnistyles } from 'react-native-unistyles';

export const StatusBarColor: FC = () => {
  const { theme, rt } = useUnistyles();
  const isDark = rt.themeName === 'dark';

  useEffect(() => {
    UnistylesRuntime.setRootViewBackgroundColor(theme.colors.background);
  }, [theme.colors.background]);

  return <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />;
};
