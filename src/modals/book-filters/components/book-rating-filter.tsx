import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { SwipeRating } from '@/components';
import { formatRating } from '@/components/rating';
import { useEvent } from '@/utils/use-event';

import { useFormState } from '../book-filters.form';
import { OpenableListItem } from './openable-list-item';

export function BookRatingFilter() {
  const [rating, setRating] = useFormState('rating');
  const clear = useEvent(() => setRating(undefined));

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
