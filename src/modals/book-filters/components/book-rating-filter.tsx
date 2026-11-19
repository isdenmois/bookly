import React, { useCallback } from 'react';
import { View } from 'react-native';
import { formatRating } from 'components/rating';
import { SwipeRating } from 'components';
import { OpenableListItem } from './openable-list-item';
import { useFormState } from '../book-filters.form';
import { StyleSheet } from 'react-native-unistyles';

export function BookRatingFilter() {
  const [rating, setRating] = useFormState('rating');
  const clear = useCallback(() => setRating(null), []);

  return (
    <OpenableListItem title='modal.rating' viewValue={formatRating(rating)} onClear={clear}>
      <View style={styles.row}>
        <SwipeRating value={rating} onChange={setRating} />
      </View>
    </OpenableListItem>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flex: 1,
  },
});
