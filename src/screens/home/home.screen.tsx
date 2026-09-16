import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainRoutes, MainScreenProps } from 'navigation/routes';
import type { FC } from 'react';
import { TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { setNavigation } from 'services/navigation';
import { BookshelvesScreen } from './screens/bookshelves.screen';
import { MainScreen } from './screens/main';
import { ProfileScreen } from './screens/profile.screen';
import { HomeSearchScreen } from './screens/search.screen';

const Tab = createBottomTabNavigator();

type Props = MainScreenProps<MainRoutes.Home>;

export const HomeScreen: FC<Props> = ({ navigation }) => {
  setNavigation(navigation);

  return (
    <Tab.Navigator
      id='home'
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarButton: TouchableOpacity,
      }}
    >
      <Tab.Screen
        name='main'
        component={MainScreen}
        options={{ tabBarIcon: icon('home'), tabBarButtonTestID: 'homeTab' }}
      />
      <Tab.Screen
        name='bookshelves'
        component={BookshelvesScreen}
        options={{ tabBarIcon: icon('book'), tabBarButtonTestID: 'shelvesTab' }}
      />
      <Tab.Screen
        name='home-search'
        component={HomeSearchScreen}
        options={{
          tabBarIcon: icon('search'),
          tabBarButtonTestID: 'searchTab',
        }}
      />
      <Tab.Screen name='profile' component={ProfileScreen} options={{ tabBarIcon: icon('user') }} />
    </Tab.Navigator>
  );
};

const icon =
  (name: string) =>
  ({ color, size }) =>
    <Icon name={name} color={color} size={size} />;
