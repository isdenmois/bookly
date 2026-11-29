import React from 'react';
import { Text, TextInput, type TextInputInstance, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button, Dialog, ListItem } from '@/components';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { api, settings } from '@/services';
import type { FantlabLoginRequest } from '@/services/api/fantlab/login';

type Props = ModalScreenProps<ModalRoutes.FantlabLogin>;

export class FantlabLoginModal extends React.Component<Props> {
  state: { isLoading: boolean; login: string | null; password: string; error: string | null } = {
    isLoading: false,
    login: settings.userId,
    password: '',
    error: null,
  };

  passwordRef: TextInputInstance | null = null;

  get isDisabled() {
    return !this.state.login || !this.state.password || this.state.isLoading;
  }

  render() {
    return (
      <Dialog style={styles.container} title='Fantlab логин' onClose={this.props.route.params.onClose}>
        {this.state.error && <Text style={styles.error}>{this.state.error.toString()}</Text>}

        <ListItem rowStyle={styles.list}>
          <TextInput
            autoFocus
            autoCapitalize='none'
            autoCorrect={false}
            style={styles.input}
            placeholder='Логин'
            returnKeyType='next'
            value={this.state.login ?? ''}
            onChangeText={this.setLogin}
            onSubmitEditing={this.focusPassword}
          />
        </ListItem>

        <ListItem rowStyle={styles.list}>
          <TextInput
            secureTextEntry
            style={styles.input}
            autoCapitalize='none'
            autoCorrect={false}
            placeholder='Пароль'
            returnKeyType='done'
            value={this.state.password}
            onChangeText={this.setPassword}
            onSubmitEditing={this.login}
            ref={this.setPasswordRef}
          />
        </ListItem>

        <View style={styles.buttonRow}>
          <Button textStyle={styles.button} disabled={this.isDisabled} label='Войти' onPress={this.login} />
        </View>
      </Dialog>
    );
  }

  setLogin = (login: string) => this.setState({ login });
  setPassword = (password: string) => this.setState({ password });
  setPasswordRef = (ref: TextInputInstance | null) => {
    this.passwordRef = ref;
  };

  focusPassword = () => this.passwordRef?.focus();

  login = async () => {
    if (this.isDisabled) {
      return;
    }

    this.setState({ isLoading: true, error: null });

    let result: FantlabLoginRequest = { auth: 0 };
    let error = null;

    try {
      result = await api.login(this.state.login ?? '', this.state.password);
    } catch (e) {
      error = e;
    }

    if (!+result.auth) {
      return this.setState({ isLoading: false, error: error || result.error_msg || 'Не удалось залогиниться' });
    }

    settings.set('fantlabAuth', result['X-Session'] ?? '');
    this.props.navigation.goBack();
    this.props.route.params.onSuccess();
  };
}

const styles = StyleSheet.create(theme => ({
  container: {
    paddingHorizontal: 20,
  },
  error: {
    color: theme.colors.danger,
  },
  list: {
    paddingVertical: 0,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.textPrimary,
    padding: 0,
    paddingRight: 5,
    paddingVertical: 15,
  },
  buttonRow: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  button: {
    width: 100,
  },
}));
