import React, { useCallback } from 'react';
import { ListItem, Checkbox } from 'components';
import { useFormState } from '../book-filters.form';
import { StyleSheet } from 'react-native-unistyles';

export function BookIsLiveLibFilter() {
  const [isLiveLib, setFilter, { form }] = useFormState('isLiveLib');
  const toggle = useCallback(() => setFilter(form.isLiveLib ? null : true), []);

  return (
    <ListItem rowStyle={styles.row} label='common.fromll' onPress={toggle}>
      <Checkbox value={isLiveLib} onValueChange={toggle} />
    </ListItem>
  );
}

const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
  },
});
