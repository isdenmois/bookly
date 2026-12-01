import { memo } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { TouchableOpacity } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Rating } from '@/components/rating';
import { t } from '@/services';
import { BOOK_STATUSES } from '@/types/book-statuses.enum';

interface Props {
  openChangeStatus: () => void;
  status?: BOOK_STATUSES;
  rating?: number | null;
  style?: StyleProp<ViewStyle>;
  ratingStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export const ReadButton = memo((props: Props) => {
  const status = props.status;

  if (status === BOOK_STATUSES.NOW) {
    return (
      <Button
        testID={props.testID}
        label={t('button.current')}
        icon={<Icon name='clock' size={18} color='accent' iconStyle='regular' />}
        style={[props.style, styles.orange]}
        textStyle={styles.textOrange}
        onPress={props.openChangeStatus}
        thin
      />
    );
  }

  if (status === BOOK_STATUSES.READ) {
    return (
      <TouchableOpacity testID={props.testID} style={styles.rating} onPress={props.openChangeStatus}>
        <Rating textStyle={props.ratingStyle} starSize={24} scale={5} value={props.rating ?? 0} />
      </TouchableOpacity>
    );
  }

  return (
    <Button
      testID={props.testID}
      label={t(status === BOOK_STATUSES.WISH ? 'button.wish' : 'button.add')}
      icon={<Icon name='bookmark' size={18} color='primary' />}
      style={[props.style, styles.green]}
      textStyle={styles.textGreen}
      onPress={props.openChangeStatus}
      thin
    />
  );
});

const styles = StyleSheet.create(theme => ({
  rating: {
    marginTop: 10,
  },
  orange: {
    backgroundColor: theme.colors.warningSurface,
    marginTop: 10,
  },
  textOrange: {
    fontSize: 18,
    color: theme.colors.accent,
  },
  green: {
    backgroundColor: theme.colors.background,
    color: theme.colors.primary,
    borderWidth: 1,
    marginTop: 10,
  },
  textGreen: {
    fontSize: 18,
    color: theme.colors.primary,
  },
}));
