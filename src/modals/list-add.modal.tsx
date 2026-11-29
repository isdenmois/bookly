import { useState } from 'react';
import { TextInput } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button, Dialog } from '@/components';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { database, t } from '@/services';
import { createList } from '@/store/list';

type Props = ModalScreenProps<ModalRoutes.ListAdd>;

export const ListAddModal = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const create = () => {
    createList(database, name);
    navigation.goBack();
  };
  const onPress = name ? create : undefined;

  return (
    <Dialog style={styles.dialog} title='modal.list-add' onApply={onPress}>
      <TextInput
        style={styles.input}
        value={name}
        returnKeyType='done'
        placeholder={t('modal.enter-list-name')}
        onChangeText={setName}
        onSubmitEditing={onPress}
      />

      <Button style={styles.button} label={t('button.add')} disabled={!name} onPress={onPress} />
    </Dialog>
  );
};

const styles = StyleSheet.create(theme => ({
  dialog: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  input: {
    fontSize: 14,
    color: theme.colors.textPrimary,
    paddingHorizontal: 0,
    paddingVertical: 10,
    margin: 0,
  },
  button: {
    marginTop: 20,
  },
}));
