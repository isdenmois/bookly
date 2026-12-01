import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { PortalHost, PortalProvider } from '@gorhom/portal';

import { CoordinatorContext } from './coordinator-context';

export function CoordinatorLayout({ children }: { children: ReactNode }) {
  const scrollY = useSharedValue(0);
  const listRefArr = useRef<{ key: string; value: any; y?: number }[]>([]);
  const tableKey = useRef<string | null>(null);
  const listFixedHeight = useRef(0);
  const [headerHeight, setHeaderHeight] = useState(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: e => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const onHeaderLayout = (e: LayoutChangeEvent) => {
    setHeaderHeight(e.nativeEvent.layout.height);
  };

  const onTabChange = (tab: string) => {
    tableKey.current = tab;
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (y >= headerHeight) {
      listFixedHeight.current = headerHeight + 1;
    } else if (y < 0) {
      listFixedHeight.current = 0;
    } else {
      listFixedHeight.current = y;
    }

    listRefArr.current.forEach(item => {
      if (item.key === tableKey.current) {
        item.y = listFixedHeight.current;

        return;
      }

      if (item.value && item.y !== listFixedHeight.current) {
        item.value.scrollTo({ y: listFixedHeight.current, animated: false });
        item.y = listFixedHeight.current;
      }
    });
  };

  const setController = (value: any, key: string) => {
    if (value) {
      listRefArr.current.push({
        key,
        value,
      });
      setTimeout(() => {
        value.scrollTo({ y: listFixedHeight.current, animated: false });
      });
    }
  };

  const getCurrentScrollView = (key?: string) => {
    return listRefArr.current.find(item => item.key === (key ?? tableKey.current))?.value;
  };

  const scrollTo = (y: number, animated?: boolean) => {
    getCurrentScrollView()?.scrollTo({ y, animated });
  };

  return (
    <CoordinatorContext.Provider
      value={{
        headerHeight,
        onHeaderLayout,
        onScroll,
        onScrollEnd,
        ref: setController,
        onTabChange,
        scrollY,
        scrollTo,
        getRoot: getCurrentScrollView,
      }}
    >
      <PortalProvider>
        <PortalHost name='pinned' />
        {children}
        <PortalHost name='fixed' />
      </PortalProvider>
    </CoordinatorContext.Provider>
  );
}
