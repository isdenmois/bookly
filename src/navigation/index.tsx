import React, { FC, useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { DarkTheme, DefaultTheme, LinkingOptions, NavigationContainer, Theme } from '@react-navigation/native';
import { DynamicValue, useDynamicValue } from 'utils/dynamic';

import { light, dark } from 'types/colors';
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
  const theme = useDynamicValue(themeValue);

  return (
    <NavigationContainer linking={linking} theme={theme}>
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

const themeValue = new DynamicValue<Theme>(
  {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: light.Primary,
      background: light.Background,
      card: light.Background,
      text: light.PrimaryText,
      border: light.Border,
      notification: light.ErrorText,
    },
  },
  {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: dark.Primary,
      background: dark.Background,
      card: dark.Background,
      text: dark.PrimaryText,
      border: dark.Border,
      notification: dark.ErrorText,
    },
  },
);
