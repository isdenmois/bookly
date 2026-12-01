import type { FC } from 'react';
import { useEffect, useMemo } from 'react';
import { useUnistyles } from 'react-native-unistyles';

import type { Theme } from '@react-navigation/native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { syncService } from '@/services';
import { useSetting } from '@/services/settings';
import { onChanges } from '@/store';

import { stackAnimation } from './animation';
import { AuthNavigator } from './auth-navigator';
import { MainNavigator } from './main-navigator';

const Stack = createNativeStackNavigator<{ App: undefined; Auth: undefined }>();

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
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        id='root'
        screenOptions={{
          headerShown: false,
          animation: stackAnimation,
          animationTypeForReplace: userId ? 'push' : 'pop',
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        {!!userId && <Stack.Screen name='App' component={AppNavigator} />}
        {!userId && <Stack.Screen name='Auth' component={AuthNavigator} />}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
