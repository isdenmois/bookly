import type { FC } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { Icon } from '@/components/icon';
import type { HomeTabParamList, MainRoutes, MainScreenProps } from '@/navigation/routes';
import { setNavigation } from '@/services/navigation';

import { TabButton } from './components/tab-button';
import { BookshelvesScreen } from './screens/bookshelves.screen';
import { MainScreen } from './screens/main';
import { ProfileScreen } from './screens/profile.screen';
import { HomeSearchScreen } from './screens/search.screen';

const Tab = createBottomTabNavigator<HomeTabParamList>();

const TAB_BAR_HEIGHT = 49;

type Props = MainScreenProps<MainRoutes.Home>;

export const HomeScreen: FC<Props> = ({ navigation }) => {
  setNavigation(navigation);

  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      id='home'
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarButton: TabButton,
        tabBarStyle: { height: TAB_BAR_HEIGHT + insets.bottom },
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
  ({ color, size }: { color: string; size: number }) => <Icon name={name} color={color} size={size} />;
