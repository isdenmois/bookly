import { memo, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { TouchIcon } from '@/components';
import { Text } from '@/components/text';
import type { ChildBook } from '@/types/book-extended';
import { useEvent } from '@/utils/use-event';

interface Props {
  book: ChildBook;
  children: any;
  onPress(): void;
  icon: any;
}

export const CollapsibleBookChild = memo<Props>(({ book, children, onPress, icon }) => {
  const [collapsed, setCollapsed] = useState(true);
  const toggleCollapse = useEvent(() => setCollapsed(!collapsed));
  const Touch: any = book.id ? TouchableOpacity : View;

  return (
    <>
      <View style={styles.row}>
        {!!book.children && (
          <TouchIcon
            style={styles.collapseIcon}
            name={collapsed ? 'plus-square' : 'minus'}
            size={18}
            color='link'
            onPress={toggleCollapse}
          />
        )}

        <View style={styles.data}>
          <Text variant='caption' color='textSecondary'>
            {book.type}
            {book.author ? `; ${book.author}` : ''}
          </Text>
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
});

function getChildBookTitle(book: ChildBook) {
  if (book.year) {
    return `${book.title} (${book.year})`;
  }

  return book.title;
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  collapseIcon: {
    paddingRight: 10,
  },
  data: {
    flexDirection: 'column',
    alignItems: 'stretch',
    flex: 1,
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
});
