import type { FC } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { Button, ListItem, Screen } from '@/components';
import { Text } from '@/components/text';
import { $isAuthorsEnabled } from '@/entities/settings';
import { RemoveDeletedLineItem } from '@/features/profile/remove-deleted';
import { type HomeTabScreenProps, MainRoutes } from '@/navigation/routes';
import { database, settings, t } from '@/services';
import { clearCache } from '@/services/api/base/create-api';
import { resetSettings } from '@/services/settings';

type Props = HomeTabScreenProps<'profile'>;

export const ProfileScreen: FC<Props> = ({ navigation }) => {
  const isAuthorsEnabled = useStore($isAuthorsEnabled);
  const insets = useSafeAreaInsets();
  const openSettings = () => navigation.push(MainRoutes.Settings);
  const openChallenge = () => navigation.push(MainRoutes.Challenge);
  const openLists = () => navigation.push(MainRoutes.Lists);
  const openAuthors = () => navigation.push(MainRoutes.Authors);
  const logout = () => {
    resetSettings();
    setTimeout(() => database.write(() => database.unsafeResetDatabase()), 500);
  };

  return (
    <Screen>
      <View style={[styles.user, { paddingTop: insets.top }]}>
        <Text variant='title'>{settings.userId}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <ListItem label='nav.settings' onPress={openSettings} />
        <ListItem label='nav.challenge' onPress={openChallenge} />
        <ListItem label='headers.lists' onPress={openLists} />
        {isAuthorsEnabled && <ListItem label='nav.authors' onPress={openAuthors} />}

        <RemoveDeletedLineItem />

        {__DEV__ && <ListItem label='Очистить API Cache' onPress={clearCache} last />}
      </ScrollView>

      <View style={styles.logout}>
        <Button label={t('button.logout')} onPress={logout} />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  user: {
    marginTop: 16,
    alignItems: 'center',
  },
  content: {
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 70,
  },
  logout: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
