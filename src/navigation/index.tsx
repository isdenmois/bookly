import React, { FC, useEffect, useMemo } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { DarkTheme, DefaultTheme, LinkingOptions, NavigationContainer, Theme } from '@react-navigation/native';
import { useUnistyles } from 'react-native-unistyles';

import { useSetting } from 'services/settings';
import { onChanges } from 'store';
import { syncService } from 'services';

import { MainNavigator, mainScreens } from './main-navigator';
import { AuthNavigator } from './auth-navigator';
import { stackAnimation } from './animation';

const Stack = createStackNavigator();

const linking: LinkingOptions<any> = {
  prefixes: [],
  config: {
    screens: {
      App: {
        screens: {
          main: mainScreens,
        },
      },
    },
  },
};

const AppNavigator: FC = () => {
  useEffect(() => {
    const subscription = onChanges.subscribe(() => syncService.sync());

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return <MainNavigator />;
};

export const Root = () => {
  const userId = useSetting('userId');
  const { theme, rt } = useUnistyles();

  const navigationTheme = useMemo<Theme>(() => {
    const base = rt.themeName === 'dark' ? DarkTheme : DefaultTheme;

    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.background,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.danger,
      },
    };
  }, [theme, rt.themeName]);

  return (
    <NavigationContainer linking={linking} theme={navigationTheme}>
      <Stack.Navigator
        id='root'
        screenOptions={{
          headerShown: false,
          cardOverlayEnabled: false,
          gestureEnabled: false,
          animation: stackAnimation,
          animationTypeForReplace: userId ? 'push' : 'pop',
        }}
      >
        {!!userId && <Stack.Screen name='App' component={AppNavigator} />}
        {!userId && <Stack.Screen name='Auth' component={AuthNavigator} />}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
