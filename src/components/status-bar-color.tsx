import React, { FC, useEffect } from 'react';
import { Platform, StatusBar } from 'react-native';
import { useDarkMode } from 'utils/dynamic';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import { dark, color } from 'types/colors';

export const StatusBarColor: FC = () => {
  const isDark = useDarkMode();

  const barStyle = isDark ? 'light-content' : 'dark-content';
  const backgroundColor = isDark ? dark.Background : color.Background;

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    changeNavigationBarColor(backgroundColor, !isDark, false);
  }, [backgroundColor, isDark]);

  return <StatusBar backgroundColor={backgroundColor} barStyle={barStyle} />;
};
