import { StyleSheet } from 'react-native-unistyles';

import { Checkbox, ListItem } from '@/components';
import { useEvent } from '@/utils/use-event';

import { useFormState } from '../book-filters.form';

export function BookReadAsAudioFilter() {
  const [audio, setFilter, { form }] = useFormState('audio');
  const toggle = useEvent(() => setFilter(form.audio ? undefined : 'y'));

  return (
    <ListItem rowStyle={styles.row} label='common.read-as-audio' onPress={toggle}>
      <Checkbox value={audio === 'y'} onValueChange={toggle} />
    </ListItem>
  );
}

const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
  },
});
