import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

interface Option {
  key: any;
  title: string;
}

interface Props {
  options: Option[];
  value: any;
  style?: any;
  onChange: (value: any) => void;
}

export function Switcher({ style, value, options, onChange }: Props) {
  const lastIndex = options.length - 1;

  return (
    <View style={[styles.container, style]}>
      {options.map((option, index) => {
        const selected = option.key === value;

        return (
          <TouchableOpacity
            style={[styles.option, selected && styles.selected, index === lastIndex && styles.lastOption]}
            key={option.key}
            onPress={() => onChange(option.key)}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>{option.title}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    borderColor: theme.colors.primary,
    borderWidth: 0.5,
    borderRadius: 5,
    overflow: 'hidden',
  },
  option: {
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightColor: theme.colors.primary,
    borderRightWidth: 0.5,
    paddingVertical: 5,
  },
  lastOption: {
    borderRightWidth: 0,
  },
  selected: {
    backgroundColor: theme.colors.primary,
  },
  text: {
    color: theme.colors.primary,
    fontSize: 13,
    fontFamily: theme.fonts.medium,
  },
  selectedText: {
    color: theme.colors.textInverse,
  },
}));
