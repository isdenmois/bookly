import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginScreen } from '@/screens/login/login.screen';

import { stackAnimation } from './animation';

const AuthStack = createNativeStackNavigator<{ login: undefined }>();

export const AuthNavigator = () => {
  return (
    <AuthStack.Navigator id='auth' screenOptions={{ headerShown: false, animation: stackAnimation }}>
      <AuthStack.Screen name='login' component={LoginScreen} />
    </AuthStack.Navigator>
  );
};
