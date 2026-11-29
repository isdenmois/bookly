import type { FC } from 'react';
import { memo } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { Checkbox, ListItem } from '@/components';
import { $allLists } from '@/entities/list';
import { useEvent } from '@/utils/use-event';

import { $selectedLists, onListSelect } from '../model';

interface RowProps {
  id: string;
  name: string;
  selected: boolean;
  onToggle: (id: string) => void;
}

const ListRow = memo(({ id, name, selected, onToggle }: RowProps) => {
  const toggle = () => onToggle(id);

  return (
    <ListItem style={styles.item} rowStyle={styles.row} label={name} onPress={toggle}>
      <Checkbox value={selected} onValueChange={toggle} />
    </ListItem>
  );
});

export const SelectedLists: FC = () => {
  const selected = useStore($selectedLists);
  const lists = useStore($allLists);
  const toggle = useEvent((id: string) => onListSelect(id));

  return (
    <View style={styles.container}>
      {lists.map(list => (
        <ListRow key={list.id} id={list.id} name={list.name} selected={selected.has(list.id)} onToggle={toggle} />
      ))}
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
