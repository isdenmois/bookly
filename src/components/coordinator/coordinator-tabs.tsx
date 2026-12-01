import type React from 'react';
import type { FC } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Dimensions } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Route } from 'react-native-tab-view';
import { TabBar, TabBarItem, type TabBarItemProps, TabView } from 'react-native-tab-view';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Portal } from '@gorhom/portal';

import { TABS_HEIGHT, useCoordinator, usePinnedHeight } from './coordinator-context';

interface Props {
  initialTab: number;
  tabs: Route[];
  extraProps: any;
  /** Resting position of the tab bar; defaults to the collapsed header height. */
  top?: number;
}

const initialLayout = {
  height: 0,
  width: Dimensions.get('window').width,
};

const WINDOW_HEIGHT = Dimensions.get('window').height;

const renderTabBarItem = <T extends Route>(props: TabBarItemProps<T>) => (
  <TabBarItem {...props} labelStyle={styles.label} />
);

export const CoordinatorTabs: FC<Props> = ({ tabs, initialTab, extraProps = {}, top }) => {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  const { ref, onScroll, headerHeight, onScrollEnd, onTabChange } = useCoordinator();
  const pinnedHeight = usePinnedHeight();
  const barTop = top ?? pinnedHeight;

  const scrollStyles = useMemo(() => {
    if (headerHeight === 0) {
      return {
        style: { flexGrow: 1 },
        contentContainerStyle: {
          flexGrow: 1,
          paddingBottom: insets.bottom,
        },
      };
    }

    return {
      style: {
        flexGrow: 1,
        height: WINDOW_HEIGHT - headerHeight,
      },
      contentContainerStyle: {
        flexGrow: 1,
        paddingTop: headerHeight + TABS_HEIGHT,
        paddingBottom: insets.bottom,
        minHeight: WINDOW_HEIGHT + headerHeight - barTop,
      },
    };
  }, [headerHeight, insets.bottom, barTop]);

  const renderTabBar = (props: any) => {
    return (
      <AnimatedTabBar top={barTop}>
        <TabBar
          {...props}
          renderTabBarItem={renderTabBarItem}
          scrollEnabled
          getLabelText={getLabelText}
          activeColor={theme.colors.textPrimary}
          inactiveColor={theme.colors.textPrimary}
          indicatorStyle={styles.indicator}
          tabStyle={styles.tabBar}
          style={styles.tab}
        />
      </AnimatedTabBar>
    );
  };
  const renderScene = ({ route }: { route: Route & { component: any } }) => {
    const Component = route.component;

    return (
      <Animated.ScrollView
        ref={node => ref(node, route.key)}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onScrollEndDrag={onScrollEnd}
        onMomentumScrollEnd={onScrollEnd}
        showsVerticalScrollIndicator={false}
        {...scrollStyles}
      >
        <Component tab={route.key} {...extraProps} />
      </Animated.ScrollView>
    );
  };

  const [state, setState] = useState(() => ({ index: initialTab, routes: tabs }));
  const setIndex = (index: number) => {
    setState({ ...state, index });
    onTabChange(tabs[index]?.key);
  };

  useEffect(() => {
    onTabChange(tabs[initialTab]?.key ?? tabs[0].key);
  }, []);

  return (
    <TabView
      lazy
      navigationState={state}
      renderTabBar={renderTabBar}
      renderScene={renderScene as any}
      onIndexChange={setIndex}
      initialLayout={initialLayout}
    />
  );
};

function AnimatedTabBar({ children, top }: { children: React.ReactNode; top: number }) {
  const { headerHeight, scrollY } = useCoordinator();

  const style = useAnimatedStyle(() => {
    if (headerHeight === 0) {
      return {
        zIndex: 3,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
      };
    }

    const translateY = interpolate(
      scrollY.value,
      [0, headerHeight - top - 1],
      [headerHeight, top],
      Extrapolation.CLAMP,
    );

    return {
      zIndex: 3,
      transform: [{ translateY }],
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      overflow: 'hidden',
      paddingBottom: 10,
    };
  }, [headerHeight]);

  return (
    <Portal hostName='pinned'>
      <Animated.View style={style}>{children}</Animated.View>
    </Portal>
  );
}

function getLabelText(scene: { route: Route }) {
  return scene.route.title;
}

const styles = StyleSheet.create(theme => ({
  indicator: {
    backgroundColor: theme.colors.primary,
    opacity: 1,
  },
  label: {
    fontSize: 18,
    textTransform: 'none',
  },
  tabBar: {
    paddingVertical: 5,
    minHeight: 10,
    width: 'auto',
  },
  tab: {
    backgroundColor: theme.colors.background,
    zIndex: 1,
  },
}));
