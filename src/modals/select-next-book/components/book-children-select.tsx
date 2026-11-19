import React, { FC } from 'react';
import { View } from 'react-native';

import { useSuspendApi } from 'shared/lib/fetcher';

import { api } from 'services';

import { CollapsibleSelectableChildren } from './collapsible-selectable-children';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  bookId: string;
}

export const BookChildrenSelect: FC<Props> = ({ bookId }) => {
  const book = useSuspendApi(api.book, { bookId }, [bookId]);

  return <View style={styles.container}>{!!book && <CollapsibleSelectableChildren book={book} />}</View>;
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
