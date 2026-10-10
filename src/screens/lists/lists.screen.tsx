import React from 'react';
import { View, ViewStyle, TextStyle, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { DynamicStyleSheet } from 'utils/dynamic';
import { dynamicColor, useSColor } from 'types/colors';
import { openModal, t } from 'services';
import { database } from 'store';
import { Button, ListItem, Screen } from 'components';
import { useObservable } from 'utils/use-observable';
import { Observable } from 'rxjs/internal/Observable';
import List from 'store/list';
import { MainRoutes, ModalRoutes } from 'navigation/routes';

function getLists(): Observable<List[]> {
  return database.collections.get('lists').query().observeWithColumns(['name']) as any;
}

export function ListsScreen({ navigation }) {
  const { s, color } = useSColor(ds);
  const lists = useObservable(getLists, [], []);
  const addList = () => openModal(ModalRoutes.ListAdd);

  return (
    <Screen>
      <FlatList
        contentContainerStyle={s.content}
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

      <View style={s.buttonContainer}>
        <Button
          label={t('button.add')}
          onPress={addList}
          icon={<Icon name='plus' size={18} color={color.PrimaryText} />}
          style={s.button}
          textStyle={s.buttonText}
        />
      </View>
    </Screen>
  );
}

const ds = new DynamicStyleSheet({
  content: {
    paddingHorizontal: 15,
    paddingBottom: 70,
  } as ViewStyle,
  buttonContainer: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  } as ViewStyle,
  button: {
    backgroundColor: dynamicColor.SearchBackground,
    elevation: 3,
  } as ViewStyle,
  buttonText: {
    color: dynamicColor.PrimaryText,
  } as TextStyle,
});
