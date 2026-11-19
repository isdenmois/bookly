import React, { useState } from 'react';
import { TextInput } from 'react-native';
import { Dialog, Button } from 'components';
import { t, database } from 'services';
import { createList } from 'store/list';
import { ModalRoutes, ModalScreenProps } from 'navigation/routes';
import { StyleSheet } from 'react-native-unistyles';

type Props = ModalScreenProps<ModalRoutes.ListAdd>;

export const ListAddModal = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const create = () => {
    createList(database, name);
    navigation.goBack();
  };
  const onPress = name ? create : null;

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
