import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Portal } from '@gorhom/portal';
import Book from 'store/book';
import { Tag } from 'components';
import { t } from 'services';
import { LocalReviewList } from './components/local-review-list';
import { FantlabReviewList } from './components/fantlab-review-list';
import { ReviewsButtons } from './reviews-buttons';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  book: Book;
}

export const ReviewsTab = (props: Props) => {
  const isLiveLib = props.book.id.startsWith('l_');
  const [source, setSource] = useState(isLiveLib ? 'LiveLib' : 'Fantlab');
  const [sort, setSort] = useState('rating');
  const type = isLiveLib ? 'LiveLib' : source;
  const bookId = isLiveLib || type === 'Fantlab' ? props.book.id : props.book.lid;
  const toggleSearchSource = useCallback(() => setSource(prev => (prev === 'Fantlab' ? 'Livelib' : 'Fantlab')), []);

  return (
    <View style={styles.container}>
      {type === 'Fantlab' && (
        <View style={styles.sortList}>
          <SelectReviewSort sort='rating' selected={sort} setSort={setSort} title={t('details.by-rating')} />
          <SelectReviewSort sort='date' selected={sort} setSort={setSort} title={t('details.by-date')} />
          <SelectReviewSort sort='mark' selected={sort} setSort={setSort} title={t('details.by-mark')} />
        </View>
      )}

      <LocalReviewList book={props.book} />
      <FantlabReviewList bookId={bookId} type={type} sort={sort} />

      <Portal hostName='fixed'>
        <ReviewsButtons book={props.book} source={type} toggleSearchSource={toggleSearchSource} />
      </Portal>
    </View>
  );
};

interface SelectReviewSortProps {
  sort: string;
  selected: string;
  title: string;
  setSort: (sort: string) => void;
}

function SelectReviewSort(props: SelectReviewSortProps) {
  const { setSort, sort } = props;
  const onPress = useCallback(() => setSort(sort), [setSort, sort]);
  const isSelected = sort === props.selected;

  return <Tag title={props.title} selected={isSelected} onPress={onPress} outline />;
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
