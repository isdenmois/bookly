// biome-ignore-all lint/suspicious/noArrayIndexKey: carousel slides are positional children with no stable ids
import type React from 'react';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useEvent } from '@/utils/use-event';

const BUBLE_SIZE = 5;

interface Props {
  children: any;
  width?: number;
  onIndexChange?: (index: number) => void;
}

export function Carousel({ children, width, onIndexChange }: Props) {
  const [currentSlide, setSlide] = useState(0);
  const style = useMemo(() => ({ width, overflow: 'hidden' as const }), [width]);
  const onScroll = useEvent((e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / (width || 1));

    if (index !== currentSlide) {
      setSlide(index);
      onIndexChange?.(index);
    }
  });

  if (children?.length < 2) {
    return children;
  }

  return (
    <View>
      <ScrollView
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        onScroll={onScroll}
        scrollEventThrottle={50}
        style={style}
        pagingEnabled
        horizontal
      >
        {children.map((c: React.ReactNode, i: number) => (
          <View key={i} style={style}>
            {c}
          </View>
        ))}
      </ScrollView>

      <View style={styles.bubbles}>
        {children.map((_c: React.ReactNode, i: number) => (
          <View key={i} style={i === currentSlide ? styles.filled : styles.empty} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  bubbles: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: 5,
  },
  empty: {
    width: BUBLE_SIZE,
    height: BUBLE_SIZE,
    backgroundColor: theme.colors.border,
    borderRadius: BUBLE_SIZE,
    alignSelf: 'center',
    marginLeft: 3,
  },
  filled: {
    width: BUBLE_SIZE,
    height: BUBLE_SIZE,
    backgroundColor: theme.colors.primary,
    borderRadius: BUBLE_SIZE,
    alignSelf: 'center',
    marginLeft: 3,
  },
}));
