import React, { useCallback } from 'react';
import { ListItem, Checkbox } from 'components';
import { useFormState } from '../book-filters.form';
import { StyleSheet } from 'react-native-unistyles';

export function BookReadAsAudioFilter() {
  const [audio, setFilter, { form }] = useFormState('audio');
  const toggle = useCallback(() => setFilter(form.audio ? null : 'y'), []);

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
