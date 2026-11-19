import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useStore } from '@nanostores/react';

import { $wishBooksCount } from 'entities/book';

import { getNavigation, openModal, t } from 'services';
import { Button, Icon } from 'components';
import { Text } from 'components/text';
import { MainRoutes, ModalRoutes } from 'navigation/routes';

export const EmptyBook = () => {
  const wishBooksCount = useStore($wishBooksCount);

  const openBookSelect = () => openModal(ModalRoutes.BookSelect);
  const openBookPicker = () => getNavigation().push(MainRoutes.BookSelect);

  return (
    <View style={styles.container}>
      <Icon name='bookmark' size={36} color='textOnImage' />

      {!wishBooksCount && (
        <Text color='textOnImage' style={styles.message}>
          {t('home.empty.no-books')}
        </Text>
      )}
      {!!wishBooksCount && (
        <Text color='textOnImage' style={styles.message}>
          {t('home.empty.choose')}
        </Text>
      )}

      {!!wishBooksCount && (
        <View style={styles.button}>
          <Button testID='bookPickButton' onPress={openBookPicker} label={t('nav.pick')} thin />
        </View>
      )}

      {!!wishBooksCount && (
        <View style={styles.button}>
          <Button testID='bookSelectButton' onPress={openBookSelect} label={t('modal.select-book')} thin />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 310,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    marginTop: 24,
    textAlign: 'center',
  },
  button: {
    marginTop: 16,
  },
});
