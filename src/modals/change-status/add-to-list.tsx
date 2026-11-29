import { memo } from 'react';
import { StyleSheet } from 'react-native-unistyles';

import { Checkbox, Icon, ListItem } from '@/components';
import { database } from '@/store';
import type List from '@/store/list';
import { useEvent } from '@/utils/use-event';
import { usePromise } from '@/utils/use-observable';

function getAllLists(): Promise<List[]> {
  return database.collections.get('lists').query().fetch() as any;
}

interface RowProps {
  id: string;
  name: string;
  includes: boolean;
  onToggle: (id: string) => void;
}

const ListRow = memo(({ id, name, includes, onToggle }: RowProps) => {
  const toggle = () => onToggle(id);

  return (
    <ListItem
      rowStyle={styles.row}
      label={name}
      icon={<Icon name='list-ul' style={styles.icon} size={20} color='textPrimary' />}
      onPress={toggle}
    >
      <Checkbox value={includes} onValueChange={toggle} />
    </ListItem>
  );
});

export function AddToList({ bookLists, onChange }: { bookLists: Set<string>; onChange: (lists: Set<string>) => void }) {
  const lists = usePromise(getAllLists, [], []);

  const toggle = useEvent((id: string) => {
    if (bookLists.has(id)) {
      bookLists.delete(id);
    } else {
      bookLists.add(id);
    }

    onChange(new Set(bookLists));
  });

  return lists.map(item => (
    <ListRow key={item.id} id={item.id} name={item.name} includes={bookLists.has(item.id)} onToggle={toggle} />
  )) as any;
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
