import { StyleSheet } from 'react-native-unistyles';

import { Checkbox, ListItem } from '@/components';
import { useEvent } from '@/utils/use-event';

import { useFormState } from '../book-filters.form';

export function BookIsLiveLibFilter() {
  const [isLiveLib, setFilter, { form }] = useFormState('isLiveLib');
  const toggle = useEvent(() => setFilter(form.isLiveLib ? undefined : true));

  return (
    <ListItem rowStyle={styles.row} label='common.fromll' onPress={toggle}>
      <Checkbox value={!!isLiveLib} onValueChange={toggle} />
    </ListItem>
  );
}

const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
  },
});
