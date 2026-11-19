import React from 'react';
import { usePromise } from 'utils/use-observable';
import { database } from 'store';
import { Icon, ListItem, Checkbox } from 'components';
import List from 'store/list';
import { StyleSheet } from 'react-native-unistyles';

function getAllLists(): Promise<List[]> {
  return database.collections.get('lists').query().fetch() as any;
}

export function AddToList({ bookLists, onChange }) {
  const lists = usePromise(getAllLists, [], []);

  return lists.map(item => {
    const includes = bookLists.has(item.id);
    const toggle = () => {
      if (includes) {
        bookLists.delete(item.id);
      } else {
        bookLists.add(item.id);
      }

      onChange(new Set(bookLists));
    };

    return (
      <ListItem
        key={item.id}
        rowStyle={styles.row}
        label={item.name}
        icon={<Icon name='list-ul' style={styles.icon} size={20} color='textPrimary' />}
        onPress={toggle}
      >
        <Checkbox value={includes} onValueChange={toggle} />
      </ListItem>
    );
  }) as any;
}

const styles = StyleSheet.create({
  row: {
    paddingLeft: 5,
    justifyContent: 'space-between',
  },
  icon: {
    minWidth: 25,
  },
  switcher: {
    marginTop: 14,
    marginBottom: 10,
  },
});
