import React from 'react';
import type { FlatList, SectionList } from 'react-native';

import hoistNonReactStatics from 'hoist-non-react-statics';
import _ from 'lodash';

type ScrollableList = FlatList<any> | SectionList<any>;

type ScrollToTop = {
  scroll(): void;
  setScroll(fn: ScrollableList): void;
};

export const ScrollToTopContext = React.createContext<ScrollToTop>({ scroll: _.noop, setScroll: _.noop });

export function withScroll<P extends object>(Component: React.ComponentType<P>) {
  class Provider extends React.Component<P, ScrollToTop> {
    setScroll = (list: ScrollableList) => this.setState({ scroll: () => scrollToTop(list) });

    state: ScrollToTop = { scroll: _.noop, setScroll: this.setScroll };

    render() {
      return (
        <ScrollToTopContext.Provider value={this.state}>
          <Component {...this.props} />
        </ScrollToTopContext.Provider>
      );
    }
  }

  return hoistNonReactStatics(Provider, Component);
}

function scrollToTop(list: ScrollableList) {
  if (!list) {
    return;
  }

  if ('scrollToOffset' in list) {
    return list.scrollToOffset({ animated: true, offset: 0 });
  }

  if ('scrollToLocation' in list) {
    return list.scrollToLocation({ animated: true, sectionIndex: 0, itemIndex: 0 });
  }
}
