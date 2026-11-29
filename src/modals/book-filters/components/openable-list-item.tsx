import type React from 'react';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { ListItem } from '@/components';
import { t } from '@/services';

interface Props {
  title: string;
  viewValue: string;
  children?: React.ReactNode;
  onClear: () => void;
  onClose?: () => void;
}

export function OpenableListItem({ title, viewValue, children, onClear, onClose }: Props) {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    setOpened(false);
  }, [viewValue]);

  const open = () => setOpened(true);
  const close = () => {
    setOpened(false);
    onClose?.();
  };
  const defined = Boolean(viewValue);

  return (
    <ListItem
      onPress={opened ? undefined : open}
      opened={opened}
      value={viewValue}
      clearable={defined && !opened}
      onChange={onClear}
    >
      {!opened && <Text style={styles.title}>{t(title)}</Text>}
      {opened && (
        <View style={styles.container}>
          <TouchableOpacity onPress={close}>
            <Text style={styles.title}>{t(title)}</Text>
          </TouchableOpacity>

          {children}
        </View>
      )}
      {defined && !opened && <Text style={styles.value}>{viewValue}</Text>}
    </ListItem>
  );
}

const styles = StyleSheet.create(theme => ({
  title: {
    fontSize: 16,
    color: theme.colors.textPrimary,
  },
  container: {
    flex: 1,
  },
  value: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
}));
