import React, { useCallback } from 'react';
import { Checkbox, ListItem } from 'components';
import { Setting } from 'services/settings';
import { settings, useSetting } from 'services/settings';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  title: string;
  param: Setting;
}

export function SettingsParamToggler({ title, param }: Props) {
  const value = useSetting(param);
  const toggle = useCallback(() => settings.set(param, !settings[param]), []);

  return (
    <ListItem style={styles.container} rowStyle={styles.row} label={title} onPress={toggle}>
      <Checkbox value={value} onValueChange={toggle} />
    </ListItem>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 'auto',
  },
  row: {
    justifyContent: 'space-between',
  },
});
