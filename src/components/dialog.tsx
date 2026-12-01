import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import { Text, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { useNavigation } from '@react-navigation/core';

import { TouchIcon } from '@/components/touch-icon';
import { t } from '@/services';
import { useEvent } from '@/utils/use-event';

interface Props {
  style?: ViewStyle;
  modalStyle?: ViewStyle;
  title?: string;
  children: ReactNode;
  testID?: string;
  rightIcon?: ReactNode;
  onApply?: () => void;
  onClose?: () => void;
}

export const Dialog = (props: Props) => {
  const navigation = useNavigation();
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();

  const back = useEvent(() => {
    navigation.goBack();
    props.onClose?.();
  });

  return (
    <View testID={props.testID} style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <TouchableWithoutFeedback onPress={back}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <View style={styles.modal}>
        <View style={[styles.modalView, props.modalStyle]}>
          {!!props.title && (
            <View style={styles.header}>
              <TouchIcon name='arrow-left' size={24} color='textPrimary' onPress={back} />
              <Text numberOfLines={1} style={[styles.title, { color: theme.colors.textPrimary }]}>
                {t(props.title)}
              </Text>
              {props.onApply && <TouchIcon name='check' size={24} color='textPrimary' onPress={props.onApply} />}
              {!props.onApply && <View style={styles.noApplyIcon} />}
              {props.rightIcon}
            </View>
          )}
          <View style={[styles.content, props.style]}>{props.children}</View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create(theme => ({
  container: {
    flex: 1,
    justifyContent: 'center',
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
  modal: {
    marginTop: 50,
    marginBottom: 100,
    paddingHorizontal: 20,
    maxWidth: 400,
    alignSelf: 'center',
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  modalView: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: theme.colors.surfaceElevated,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  title: {
    fontSize: 24,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 20,
  },
  content: {
    flexDirection: 'column',
    alignItems: 'stretch',
    maxHeight: '100%',
  },
  noApplyIcon: {
    width: 24,
    height: 25,
  },
}));
