import { useEffect, useMemo } from 'react';
import { Animated, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { useNavigation } from '@react-navigation/core';

import { confirm } from '@/screens/details/tabs/details-tab/book-details-lines';
import { t } from '@/services';

export interface Action {
  id: string;
  label: string;
  dangerous?: boolean;
}

type Props = {
  actions: Action[];
  onSelect(actionId: string): void;
};

export function ActionSheet({ actions, onSelect }: Props) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const value = useMemo(() => new Animated.Value(0), []);
  const sheetStyle = useMemo(
    () => ({
      transform: [
        {
          translateY: value.interpolate({ inputRange: [0, 1], outputRange: [actions.length * 46, 0] }),
        },
      ],
    }),
    [actions.length],
  );

  useEffect(() => {
    Animated.timing(value, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, []);

  const onBack = () => navigation.goBack();

  return (
    <View style={styles.modal}>
      <TouchableWithoutFeedback onPress={onBack}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.container, sheetStyle, { paddingBottom: insets.bottom }]}>
        {actions.map(action => (
          <TouchableOpacity key={action.id} style={styles.item} onPress={() => select(action, onSelect, onBack)}>
            <Text style={[styles.text, action.dangerous && styles.dangerous]}>{t(action.label)}</Text>
          </TouchableOpacity>
        ))}
      </Animated.View>
    </View>
  );
}

function select(action: Action, onSelect: (id: string) => void, onBack: () => void) {
  onBack();

  if (action.dangerous) {
    confirm('Are you sure?').then(() => onSelect(action.id));
  } else {
    setTimeout(() => onSelect(action.id));
  }
}

const styles = StyleSheet.create(theme => ({
  modal: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'stretch',
  },
  backdrop: {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.5,
    position: 'absolute',
    backgroundColor: theme.colors.scrim,
  },
  container: {
    backgroundColor: theme.colors.surfaceElevated,
  },
  item: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  text: {
    fontSize: 16,
    color: theme.colors.textPrimary,
  },
  dangerous: {
    color: theme.colors.danger,
  },
}));
