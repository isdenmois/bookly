import { memo } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { Button, Icon } from '@/components';
import { useCoordinator } from '@/components/coordinator/coordinator-context';
import { ModalRoutes } from '@/navigation/routes';
import { openModal, t } from '@/services';
import type Book from '@/store/book';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';

interface Props {
  book: Book;
  source: string;
  toggleSearchSource: () => void;
}

export const ReviewsButtons = memo<Props>(({ book, source, toggleSearchSource }) => {
  const { scrollY } = useCoordinator() ?? {};
  const insets = useSafeAreaInsets();
  const style = useTransformStyle(scrollY, insets.bottom);

  const openReviewWriteModal = () => openModal(ModalRoutes.ReviewWrite, { book });

  const hasRead = book.status === BOOK_STATUSES.READ;

  if (!hasRead && !book.lid) {
    return null;
  }

  return (
    <Animated.View style={style}>
      {hasRead && (
        <Button
          label={t('button.add')}
          onPress={openReviewWriteModal}
          icon={<Icon name='edit' size={18} color='textPrimary' />}
          style={styles.button}
          textStyle={styles.buttonText}
        />
      )}

      {!!book.lid && (
        <Button
          label={source}
          onPress={toggleSearchSource}
          icon={<Icon name='globe' size={18} color='textPrimary' />}
          style={styles.button}
          textStyle={styles.buttonText}
        />
      )}
    </Animated.View>
  );
});

const BUTTON_TOP = 60;

function useTransformStyle(scrollY: SharedValue<number> | undefined, bottomInset: number) {
  return useAnimatedStyle(() => {
    if (!scrollY) {
      return { ...styles.buttonContainer, position: 'fixed', bottom: 32 + bottomInset } as any;
    }

    const translateY = interpolate(scrollY.value, [0, 2 * BUTTON_TOP], [0, BUTTON_TOP], Extrapolation.CLAMP);

    return { ...styles.buttonContainer, bottom: 10 + bottomInset, transform: [{ translateY }] } as any;
  }, [scrollY, styles.buttonContainer, bottomInset]);
}

const styles = StyleSheet.create(theme => ({
  container: {
    padding: 16,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
    backgroundColor: theme.colors.inputBackground,
    elevation: 3,
  },
  buttonText: {
    color: theme.colors.textPrimary,
  },
  sortList: {
    flexDirection: 'row',
  },
}));
