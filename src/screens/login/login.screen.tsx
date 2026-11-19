import React from 'react';
import { View, KeyboardAvoidingView } from 'react-native';
import { Button, Icon, ListItem } from 'components';
import { Text } from 'components/text';
import { ActivityIndicator } from 'components/activity-indicator';
import { StyleSheet } from 'react-native-unistyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loginPalette } from 'styles';

import { LoginTriangles } from './login-triangles';
import { useLoginStore } from './login.store';

export function LoginScreen() {
  const { login, setLogin, submit, submitting } = useLoginStore();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LoginTriangles />

      <KeyboardAvoidingView style={styles.cardContainer} behavior='padding' enabled>
        <View>
          <Text variant='heading' color='textInverse' style={styles.headerTitle}>
            Вход в аккаунт
          </Text>
        </View>

        <View style={styles.card}>
          <ListItem
            testID='loginField'
            autoCapitalize='none'
            autoFocus
            placeholder='Имя пользователя'
            value={login}
            onChange={setLogin}
            onSubmit={submit}
            icon={<Icon name='user' size={18} color='textPrimary' />}
          />

          {submitting && <ActivityIndicator size='large' />}

          {!submitting && <Button testID='submitButton' label='Войти' disabled={!login} onPress={submit} />}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    backgroundColor: loginPalette.mint,
    flex: 1,
    overflow: 'hidden',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: theme.colors.background,
    marginHorizontal: 20,
    marginTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderRadius: 5,
    width: 300,
  },
  headerTitle: {
    textAlign: 'center',
  },
}));
