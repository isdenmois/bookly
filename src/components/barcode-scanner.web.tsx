import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

interface Props {
  style?: ViewStyle;
  onScan: (code: string) => void;
}

// Camera scanning is not available on the web build.
export function BarcodeScanner({ style }: Props) {
  return (
    <View style={[style, s.placeholder]}>
      <Text style={s.placeholderText}>camera.unavailable</Text>
    </View>
  );
}

const s = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#757575',
  },
});
