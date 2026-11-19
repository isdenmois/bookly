import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Text } from 'components/text';

interface Props {
  value: string | number;
  label: string;
  testID?: string;
}

export function Counter(props: Props) {
  return (
    <View style={styles.container}>
      <Text variant='title' style={styles.value} testID={props.testID}>
        {props.value}
      </Text>
      <Text variant='bodySm' style={styles.label}>
        {props.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'column',
    flex: 1,
    alignItems: 'center',
  },
  value: {
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginBottom: 5,
    fontWeight: 'bold',
  },
  label: {
    color: theme.colors.textPrimary,
  },
}));
