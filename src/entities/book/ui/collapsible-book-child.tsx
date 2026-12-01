import type { Ref } from 'react';
import { memo, useState } from 'react';
import type { ViewInstance } from 'react-native';
import { TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { TouchIcon } from '@/components/touch-icon';
import type { ChildBook } from '@/types/book-extended';
import { useEvent } from '@/utils/use-event';

interface Props {
  book: ChildBook;
  children: any;
  onPress(): void;
  icon: any;
  read?: boolean;
  initiallyExpanded?: boolean;
  rowRef?: Ref<ViewInstance>;
  onRowLayout?: () => void;
}

export const CollapsibleBookChild = memo<Props>(
  ({ book, children, onPress, icon, read, initiallyExpanded, rowRef, onRowLayout }) => {
    const [collapsed, setCollapsed] = useState(!initiallyExpanded);
    const toggleCollapse = useEvent(() => setCollapsed(!collapsed));
    const Touch: any = book.id ? TouchableOpacity : View;

    return (
      <>
        <View ref={rowRef} onLayout={onRowLayout} style={[styles.row, read && styles.rowRead]}>
          {!!book.children && (
            <TouchIcon
              style={styles.collapseIcon}
              name={collapsed ? 'plus-square' : 'minus'}
              size={18}
              color={collapsed ? 'textSecondary' : 'textPrimary'}
              onPress={toggleCollapse}
            />
          )}

          <View style={styles.data}>
            <View style={styles.captionRow}>
              {read && <Icon testID='readStar' style={styles.readStar} name='star' size={12} color='star' />}
              <Text variant='caption' color='textSecondary' style={styles.captionText}>
                {book.type}
                {book.author ? `; ${book.author}` : ''}
              </Text>
            </View>
            <Touch onPress={onPress} style={styles.touch}>
              <Text variant='body' style={styles.value}>
                {getChildBookTitle(book)}
              </Text>
              {!!book.id && icon}
            </Touch>
          </View>
        </View>

        {!collapsed && <View style={styles.children}>{children}</View>}
      </>
    );
  },
);

function getChildBookTitle(book: ChildBook) {
  if (book.year) {
    return `${book.title} (${book.year})`;
  }

  return book.title;
}

const styles = StyleSheet.create(theme => ({
  row: {
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  rowRead: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radii.sm,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  collapseIcon: {
    paddingRight: 10,
  },
  data: {
    flexDirection: 'column',
    alignItems: 'stretch',
    flex: 1,
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  captionText: {
    flexShrink: 1,
  },
  readStar: {
    marginRight: theme.spacing.xs,
  },
  touch: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    fontSize: 18,
    marginRight: 5,
    flex: 1,
  },
  children: {
    paddingLeft: 28,
  },
}));
