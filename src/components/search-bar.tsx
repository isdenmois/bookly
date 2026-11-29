import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { TextInput, type TextInputInstance, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Icon } from '@/components/icon';
import { TouchIcon } from '@/components/touch-icon';

interface Props {
  value: string;
  actionIcon?: string;
  onChange: (value: string) => void;
  onSearch: (value?: string) => void;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
  placeholder?: string;
  onBack?: () => void;
  onClose?: () => void;
  onAction?: () => void;
}

export function SearchBar({
  style,
  value,
  actionIcon,
  onChange,
  onSearch,
  onBack,
  onClose,
  onAction,
  autoFocus,
  placeholder,
}: Props) {
  const input = React.useRef<TextInputInstance>(null);
  const { theme } = useUnistyles();

  const focus = () => input.current?.focus();
  const clear = () => {
    onChange('');
    focus();
  };
  const toSearch = () => {
    if (value) {
      onSearch(value);
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <View style={style ? [styles.container, style] : styles.container}>
      {onBack && (
        <TouchIcon
          padding={5}
          style={[styles.touchIcon, styles.leftIcon]}
          onPress={onBack}
          name='chevron-left'
          size={20}
          color='textPrimary'
          testID='goBackButton'
        />
      )}
      {!onBack && <Icon style={styles.searchIcon} name='search' size={20} color='textSecondary' />}

      <TextInput
        style={styles.text}
        autoFocus={autoFocus}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={toSearch}
        returnKeyType='search'
        ref={input}
        testID='searchBar'
      />

      {!!value && (
        <TouchIcon
          padding={5}
          style={[styles.touchIcon, styles.rightIcon]}
          onPress={clear}
          name='times'
          size={20}
          color='textPrimary'
          testID='searchClear'
        />
      )}
      {!value && actionIcon && (
        <TouchIcon
          padding={5}
          style={[styles.touchIcon, styles.rightIcon]}
          onPress={onAction}
          name={actionIcon}
          size={20}
          color='textPrimary'
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    height: 40,
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.radii.sm,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  text: {
    flex: 1,
    marginHorizontal: 5,
    fontSize: 16,
    padding: 0,
    color: theme.colors.textPrimary,
  },
  touchIcon: {
    paddingVertical: 5,
  },
  leftIcon: {
    paddingLeft: 5,
  },
  rightIcon: {
    paddingRight: 5,
  },
  searchIcon: {
    padding: 10,
    paddingRight: 5,
  },
}));
