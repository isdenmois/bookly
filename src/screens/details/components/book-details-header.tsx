import React, { memo, useMemo } from 'react';
import { Linking, View } from 'react-native';
import { getNavigation } from 'services';
import { TouchIcon } from 'components';
import { StyleSheet } from 'react-native-unistyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  bookId: string;
  testID?: boolean;
  children: any;
};

export const BookDetailsHeader = memo<Props>(({ bookId, testID, children }) => {
  const insets = useSafeAreaInsets();
  const url = useMemo(
    () =>
      bookId && bookId.startsWith('l_')
        ? `https://livelib.ru/book/${bookId.replace('l_', '')}`
        : `https://fantlab.ru/work${bookId}`,
    [bookId],
  );

  const openWeb = () => Linking.openURL(url);
  const goBack = () => getNavigation().goBack();
  const goToHome = () => getNavigation().popToTop();

  return (
    // paddingTop in `container` is replaced by the inset, so add the old top gap back
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <TouchIcon
        style={styles.icon}
        paddingHorizontal={15}
        name='arrow-left'
        size={24}
        color='textInverse'
        onPress={goBack}
        onLongPress={goToHome}
        testID={testID ? 'goBackButton' : undefined}
      />
      {children}
      <TouchIcon
        style={styles.icon}
        paddingHorizontal={15}
        name='globe'
        size={24}
        color='textInverse'
        onPress={openWeb}
      />
    </View>
  );
});

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingVertical: 10,
  },
  icon: {
    zIndex: 2,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 24,
    textAlign: 'center',
    flex: 1,
  },
  iconPlaceholder: {
    width: 45,
  },
}));
