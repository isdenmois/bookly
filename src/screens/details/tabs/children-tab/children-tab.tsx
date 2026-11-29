import { memo } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { BookExtended } from '@/types/book-extended';

import { CollapsibleChildren } from './collapsible-children';

interface Props {
  book: BookExtended;
}

export const ChildrenTab = memo<Props>(({ book }) => {
  return (
    <View style={styles.container}>
      {book.children.map(childBook => (
        <CollapsibleChildren key={childBook.id || childBook.title} book={childBook} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
