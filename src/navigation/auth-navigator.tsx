import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LoginScreen } from 'screens/login/login.screen';
import { stackAnimation } from './animation';

const AuthStack = createStackNavigator();

export const AuthNavigator = () => {
  return (
    <AuthStack.Navigator id='auth' screenOptions={{ headerShown: false, animation: stackAnimation }}>
      <AuthStack.Screen name='login' component={LoginScreen} />
    </AuthStack.Navigator>
  );
};
