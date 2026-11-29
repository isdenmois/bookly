import type { FC } from 'react';
import { useEffect, useMemo } from 'react';
import { useUnistyles } from 'react-native-unistyles';

import type { LinkingOptions, NavigatorScreenParams, Theme } from '@react-navigation/native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { syncService } from '@/services';
import { useSetting } from '@/services/settings';
import { onChanges } from '@/store';

import { stackAnimation } from './animation';
import { AuthNavigator } from './auth-navigator';
import { MainNavigator } from './main-navigator';
import { type AppParamList, MainRoutes } from './routes';

const Stack = createStackNavigator<{ App: undefined; Auth: undefined }>();

type LinkingParamList = {
  App: NavigatorScreenParams<AppParamList>;
  Auth: undefined;
};

const linking: LinkingOptions<LinkingParamList> = {
  prefixes: [],
  config: {
    screens: {
      App: {
        screens: {
          [MainRoutes.Home]: '',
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
