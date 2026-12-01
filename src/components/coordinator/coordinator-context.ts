import { createContext, useContext } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ICoordinatorContext {
  headerHeight: number;
  onHeaderLayout: (event: LayoutChangeEvent) => void;
  onTabChange: (key: string) => void;
  scrollY: SharedValue<number>;
  onScroll: any;
  onScrollEnd: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  getRoot(key?: string): any;
  scrollTo(offset: number, animated?: boolean): void;
  ref: (node: any, key: string) => void;
}

export const CoordinatorContext = createContext<ICoordinatorContext | null>(null);
export const useCoordinator = (): ICoordinatorContext => {
  const context = useContext(CoordinatorContext);

  if (!context) {
    throw new Error('Coordinator context is not available');
  }

  return context;
};

export const PINNED_HEIGHT = 80;
export const TABS_HEIGHT = 46;

/**
 * Height of the collapsed header. `PINNED_HEIGHT` covers the pinned content only,
 * while the pinned header is rendered edge-to-edge and also occupies the status bar area.
 */
export function usePinnedHeight() {
  const { top } = useSafeAreaInsets();

  return PINNED_HEIGHT + top;
}
