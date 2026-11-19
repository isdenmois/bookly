import React from 'react';
import { ViewStyle, TextStyle, TouchableOpacity } from 'react-native';
import { Icon } from 'components/icon';
import { BOOK_STATUSES } from 'types/book-statuses.enum';
import { BookData } from 'store/book';
import { Button } from 'components/button';
import { Rating } from 'components/rating';
import { t } from 'services';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  openChangeStatus: () => void;
  book: BookData;
  style?: ViewStyle;
  ratingStyle?: TextStyle;
  testID?: string;
  status?: BOOK_STATUSES;
}

export function ReadButton(props: Props) {
  const status = props.book.status;

  if (status === BOOK_STATUSES.NOW) {
    return (
      <Button
        testID={props.testID}
        label={t('button.current')}
        icon={<Icon name='clock' size={18} color='accent' />}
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
        <Rating textStyle={props.ratingStyle} starSize={24} scale={5} value={props.book.rating} />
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
}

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
