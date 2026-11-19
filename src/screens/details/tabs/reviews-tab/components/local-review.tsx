import React, { useCallback } from 'react';
import { Text, View } from 'react-native';
import { openModal, settings } from 'services';
import { BookData } from 'store/book';
import Review from 'store/review';
import { formatDate } from 'utils/date';
import { ExpandableText, TouchIcon } from 'components';
import { confirmRemoveModel } from '../../details-tab/book-details-lines';
import { ModalRoutes } from 'navigation/routes';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  book: BookData;
  review: Review;
}

const navigate = (review, book) => openModal(ModalRoutes.ReviewWrite, { review, book });

export function LocalReview({ review, book }: Props) {
  const openEditReview = useCallback(() => navigate(review, book), []);
  const deleteReview = useCallback(() => confirmRemoveModel(review, 'удалить отзыв'), []);

  return (
    <View style={styles.container}>
      <View style={styles.dataRow}>
        <View style={styles.mainInfo}>
          <Text style={styles.user}>{settings.userId}</Text>
          <Text style={styles.date}>{formatDate(review.date)}</Text>
        </View>
        <TouchIcon style={styles.icon} name='times' size={24} color='danger' onPress={deleteReview} />
        <TouchIcon style={styles.icon} name='pen' size={16} color='textPrimary' onPress={openEditReview} />
      </View>

      <ExpandableText>{review.body}</ExpandableText>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    marginTop: 15,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    borderRadius: 16,
  },
  user: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    marginLeft: 10,
    fontFamily: theme.fonts.medium,
  },
  date: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginLeft: 10,
  },
  rating: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    marginLeft: 3,
  },
  icon: {
    marginLeft: 20,
  },
}));
