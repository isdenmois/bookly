import React, { useRef, useState } from 'react';
import { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { PortalProvider, PortalHost } from '@gorhom/portal';
import { CoordinatorContext } from './coordinator-context';

export function CoordinatorLayout({ children }) {
  const scrollY = useSharedValue(0);
  const listRefArr = useRef([]);
  const tableKey = useRef(null);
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

  const onTabChange = tab => {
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

  const setController = (value, key) => {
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

  const getCurrentScrollView = () => {
    return listRefArr.current.find(item => item.key === tableKey.current)?.value;
  };

  const scrollTo = (y: number, animated?: boolean) => {
    getCurrentScrollView().scrollTo({ y, animated });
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
