import { createRef } from 'react';

import type { MainNavigationProp, MainRoutes, ModalParamList, ModalRoutes } from '@/navigation/routes';

const navigationRef = createRef<any>();

export function setNavigation(navigation: MainNavigationProp<MainRoutes.Home>) {
  navigationRef.current = navigation;
}

export const getNavigation = () => navigationRef.current as MainNavigationProp<MainRoutes.Home>;
export const openModal = <RouteName extends ModalRoutes>(screen: RouteName, params?: ModalParamList[RouteName]) =>
  navigationRef.current.push(screen, params);
