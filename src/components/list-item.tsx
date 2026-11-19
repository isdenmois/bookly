import React, { ReactNode } from 'react';
import { TouchableOpacity, View, ViewStyle, KeyboardTypeOptions, TextInput } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Text } from './text';
import { TouchIcon } from './touch-icon';
import { t } from 'services';

interface Props {
  children?: ReactNode;
  value?: string;
  label?: string;
  first?: boolean;
  last?: boolean;
  opened?: boolean;
  border?: boolean;
  counter?: ReactNode;
  icon?: ReactNode;
  selected?: ReactNode;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: any;
  autoFocus?: any;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  rowStyle?: ViewStyle;
  testID?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  onChange?: (text: string) => void;
  onSubmit?: () => void;
  onBlur?: () => void;
}

export class ListItem extends React.Component<Props> {
  static defaultProps = {
    border: true,
  };

  input: TextInput;

  render() {
    const { style, icon, counter, first, opened, border, selected, label, disabled, children, testID } = this.props;
    const isEditable = Boolean(this.props.onChange);
    const Container: any = (this.props.onPress || isEditable) && !disabled && !opened ? TouchableOpacity : View;
    const textStyle = [styles.text, !!label && styles.textRight];

    return (
      <Container
        style={[styles.container, style]}
        onPress={this.onPress}
        onLongPress={this.props.onLongPress}
        testID={counter || isEditable ? null : testID}
      >
        {!!icon && <View style={styles.icon}>{icon}</View>}
        <View
          style={[
            border && styles.border,
            first && styles.borderFirst,
            disabled && styles.disabled,
            this.props.rowStyle,
          ]}
        >
          {!!label && (
            <Text variant='body' style={styles.label}>
              {t(label)}
            </Text>
          )}
          {!children && !isEditable && (
            <Text variant='body' style={textStyle}>
              {this.props.value}
            </Text>
          )}
          {!children && isEditable && (
            <TextInput
              style={textStyle}
              value={(this.props.value || '').toString()}
              returnKeyType='done'
              keyboardType={this.props.keyboardType}
              placeholder={this.props.placeholder}
              onChangeText={this.props.onChange}
              onBlur={this.props.onBlur}
              onSubmitEditing={this.props.onSubmit}
              autoCapitalize={this.props.autoCapitalize}
              ref={this.setRef}
              testID={testID}
            />
          )}
          {children}
          {counter !== undefined && (
            <Text style={styles.counter} testID={testID}>
              {counter}
            </Text>
          )}
          {selected}
          {!!this.props.clearable && !!this.props.value && (
            <TouchIcon paddingLeft={10} name='times' size={20} color='textPrimary' onPress={this.clear} />
          )}
        </View>
      </Container>
    );
  }

  focus() {
    if (this.input) {
      this.input.focus();
    }
  }

  setRef = ref => (this.input = ref);

  onPress = () => {
    this.focus();
    this.props.onPress?.();
  };

  clear = () => {
    this.focus();

    this.props.onChange(null);
  };
}

const styles = StyleSheet.create(theme => ({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    width: '100%',
  },
  border: {
    flexDirection: 'row',
    paddingVertical: 15,
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 5,
  },
  borderFirst: {
    borderTopWidth: 0.5,
    borderTopColor: theme.colors.border,
  },
  label: {
    color: theme.colors.textPrimary,
  },
  text: {
    flex: 1,
    color: theme.colors.textPrimary,
    padding: 0,
    margin: 0,
    height: 20,
  },
  textRight: {
    textAlign: 'right',
  },
  counter: {
    marginLeft: 10,
    color: theme.colors.textSecondary,
  },
  icon: {
    marginRight: 15,
  },
  disabled: {
    opacity: 0.3,
  },
}));
