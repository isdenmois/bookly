import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import type { Observable } from 'rxjs/internal/Observable';

import { Button, Icon, ListItem, Screen } from '@/components';
import type { MainScreenProps } from '@/navigation/routes';
import { MainRoutes, ModalRoutes } from '@/navigation/routes';
import { openModal, t } from '@/services';
import { database } from '@/store';
import type List from '@/store/list';
import { useObservable } from '@/utils/use-observable';

function getLists(): Observable<List[]> {
  return database.collections.get('lists').query().observeWithColumns(['name']) as any;
}

export function ListsScreen({ navigation }: MainScreenProps<MainRoutes.Lists>) {
  const lists = useObservable(getLists, [], []);
  const insets = useSafeAreaInsets();
  const addList = () => openModal(ModalRoutes.ListAdd);

  return (
    <Screen safeBottom>
      <FlatList
        contentContainerStyle={styles.content}
        data={lists}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ListItem
            label={item.name}
            onPress={() => navigation.push(MainRoutes.WishList, { listId: item.id, listName: item.name })}
            onLongPress={() => openModal(ModalRoutes.ListEdit, { list: item })}
          />
        )}
      />

      <View style={[styles.buttonContainer, { bottom: 24 + insets.bottom }]}>
        <Button
          label={t('button.add')}
          onPress={addList}
          icon={<Icon name='plus' size={18} color='textPrimary' />}
          style={styles.button}
          textStyle={styles.buttonText}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create(theme => ({
  content: {
    paddingHorizontal: 15,
    paddingBottom: 70,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  button: {
    backgroundColor: theme.colors.inputBackground,
    elevation: 3,
  },
  buttonText: {
    color: theme.colors.textPrimary,
  },
}));
