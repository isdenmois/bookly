import React, { FC } from 'react';
import { ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@nanostores/react';

import { $allLists } from 'entities/list';
import { $listBooks, $readBooksLimited, $wishBooksLimited } from 'entities/book';
import { Bookshelf } from 'features/bookshelf';

import { getNavigation } from 'services';
import { MainRoutes } from 'navigation/routes';
import List from 'store/list';

const openReadList = () => getNavigation().push(MainRoutes.ReadList);
const openWishList = () => getNavigation().push(MainRoutes.WishList);
const openList = (list: List) => () =>
  getNavigation().push(MainRoutes.WishList, { listId: list.id, listName: list.name });

export const BookshelvesScreen: FC = () => {
  const lists = useStore($allLists);
  const insets = useSafeAreaInsets();

  return (
    <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16 }]} testID='shelvesScreen'>
      <Bookshelf title='Read books' list={$readBooksLimited} onViewAllPress={openReadList} counterTestId='readCount' />

      <View style={styles.nextShelf}>
        <Bookshelf
          title='Want to read'
          list={$wishBooksLimited}
          onViewAllPress={openWishList}
          counterTestId='wishCount'
        />
      </View>

      {lists.map(list => (
        <View key={list.id} style={styles.nextShelf}>
          <Bookshelf title={list.name} list={$listBooks(list.id)} onViewAllPress={openList(list)} />
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
  },
  nextShelf: {
    marginTop: 48,
  },
});
