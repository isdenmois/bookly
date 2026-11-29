import type React from 'react';
import type { FC } from 'react';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Portal } from '@gorhom/portal';

import { useCoordinator, usePinnedHeight } from './coordinator-context';

export const CoordinatorHeader: FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { headerHeight, onHeaderLayout, scrollY } = useCoordinator();
  const pinnedHeight = usePinnedHeight();

  const style = useAnimatedStyle(() => {
    if (headerHeight === 0) {
      return {};
    }

    const COLLAPSE_HEIGHT = headerHeight - pinnedHeight;
    const translateY = interpolate(
      scrollY.value,
      [-1, 0, COLLAPSE_HEIGHT, COLLAPSE_HEIGHT + 1],
      [0, 0, -COLLAPSE_HEIGHT, -COLLAPSE_HEIGHT],
      Extrapolation.CLAMP,
    );

    return {
      transform: [{ translateY }],
      left: 0,
      right: 0,
      position: 'absolute',
      top: 0,
      zIndex: 1,
    };
  }, [headerHeight, pinnedHeight]);

  return (
    <Animated.View style={style} onLayout={onHeaderLayout}>
      {children}
    </Animated.View>
  );
};

interface CollapsibleProps {
  title: string;
  children?: React.ReactNode;
}

export const CoordinatorCollapsible: FC<CollapsibleProps> = ({ children }) => {
  const { headerHeight, scrollY } = useCoordinator();

  const style = useAnimatedStyle(() => {
    if (headerHeight === 0) {
      return {};
    }

    const translateY = interpolate(scrollY.value, [0, headerHeight], [0, -headerHeight], Extrapolation.CLAMP);

    return { transform: [{ translateY }] };
  }, [headerHeight]);

  return <Animated.View style={style}>{children}</Animated.View>;
};

export const CoordinatorPinned: FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { scrollY } = useCoordinator();
  const pinnedHeight = usePinnedHeight();

  const style = useAnimatedStyle(() => {
    const translateY = interpolate(scrollY.value, [0, 32, 33], [-pinnedHeight, -pinnedHeight, 0], Extrapolation.CLAMP);
    const opacity = interpolate(scrollY.value, [0, 33, pinnedHeight], [0, 0, 1], Extrapolation.CLAMP);

    return {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: pinnedHeight,
      transform: [{ translateY }],
      zIndex: 2,
      opacity,
    };
  }, [pinnedHeight]);

  return (
    <Portal hostName='pinned'>
      <Animated.View style={style}>{children}</Animated.View>
    </Portal>
  );
};
