import type { FC } from 'react';
import { memo } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { $listBooks, $readBooksLimited, $wishBooksLimited } from '@/entities/book';
import { $allLists } from '@/entities/list';
import { Bookshelf } from '@/features/bookshelf';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation } from '@/services';

const openReadList = () => getNavigation().push(MainRoutes.ReadList);
const openWishList = () => getNavigation().push(MainRoutes.WishList);
const openList = (listId: string, listName: string) => getNavigation().push(MainRoutes.WishList, { listId, listName });

const ListShelf = memo(({ id, name }: { id: string; name: string }) => (
  <View style={styles.nextShelf}>
    <Bookshelf title={name} list={$listBooks(id)} onViewAllPress={() => openList(id, name)} />
  </View>
));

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
        <ListShelf key={list.id} id={list.id} name={list.name} />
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
