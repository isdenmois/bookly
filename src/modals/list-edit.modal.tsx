import type { FC } from 'react';
import { useState } from 'react';
import { TextInput } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button, Dialog, TouchIcon } from '@/components';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { confirm } from '@/screens/details/tabs/details-tab/book-details-lines';
import { database, t } from '@/services';

type Props = ModalScreenProps<ModalRoutes.ListEdit>;

export const ListEditModal: FC<Props> = ({ navigation, route }) => {
  const list = route.params.list;
  const [name, setName] = useState(list.name);
  const update = () => {
    list.setName(name);
    navigation.goBack();
  };
  const remove = () =>
    confirm(list.name, t('modal.list-remove')).then(() => {
      database.write(() => list.markAsDeleted());
      navigation.goBack();
    });
  const enabled = name && name !== list.name;
  const onPress = enabled ? update : undefined;
  const deleteIcon = <TouchIcon name='trash' size={22} color='textPrimary' onPress={remove} paddingLeft={10} />;

  return (
    <Dialog style={styles.dialog} title='modal.list-edit' onApply={onPress} rightIcon={deleteIcon}>
      <TextInput
        style={styles.input}
        value={name}
        returnKeyType='done'
        placeholder={t('modal.enter-list-name')}
        onChangeText={setName}
        onSubmitEditing={onPress}
      />

      <Button style={styles.button} label={t('button.apply')} disabled={!name} onPress={onPress} />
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
