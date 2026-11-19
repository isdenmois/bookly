import React, { FC } from 'react';
import { View } from 'react-native';
import { useStore } from '@nanostores/react';
import { $allLists } from 'entities/list';
import { Checkbox, ListItem } from 'components';
import { $selectedLists, onListSelect } from '../model';
import { StyleSheet } from 'react-native-unistyles';

export const SelectedLists: FC = () => {
  const selected = useStore($selectedLists);
  const lists = useStore($allLists);

  return (
    <View style={styles.container}>
      {lists.map(list => {
        const toggle = () => onListSelect(list.id);
        return (
          <ListItem key={list.id} style={styles.item} rowStyle={styles.row} label={list.name} onPress={toggle}>
            <Checkbox value={selected.has(list.id)} onValueChange={toggle} />
          </ListItem>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
  },
  item: {
    width: 'auto',
  },
  row: {
    justifyContent: 'space-between',
  },
});
