import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { PanResponder, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { times } from 'rambdax';

import { Icon } from '@/components/icon';
import { Text } from '@/components/text';

const SIZE = 10;

type SwipeInterval = { from: number; to: number };

interface SwipeRatingProps {
  value: number | SwipeInterval;
  size?: number;
  style?: StyleProp<ViewStyle>;
  onChange?: (value: SwipeInterval) => void;
}

interface SwiperRatingState {
  start?: number;
  from: number;
  to: number;
  initFrom?: number;
  initTo?: number;
}

const valueFromProps = (value: number | SwipeInterval) => {
  const isObject = value && typeof value === 'object';
  const from = ((isObject ? +(value as SwipeInterval).from : +value) || 0) - 1;
  const to = ((isObject ? +(value as SwipeInterval).to : +value) || 0) - 1;

  return { from, to };
};

export function formatRating(rating: any): string {
  if (!rating) {
    return '';
  }

  if (typeof rating !== 'object') {
    return rating.toString();
  }

  if (rating.from < 0) {
    return '';
  }

  if (rating.from === rating.to) {
    return rating.from || '';
  }

  return `${rating.from} - ${rating.to}`;
}

export class SwipeRating extends React.PureComponent<SwipeRatingProps, SwiperRatingState> {
  static defaultProps: Partial<SwipeRatingProps> = { size: SIZE };

  static getDerivedStateFromProps(nextProps: SwipeRatingProps, prevState: SwiperRatingState) {
    const { from, to } = valueFromProps(nextProps.value);

    if (!prevState || (prevState.initFrom === from && prevState.initTo === to)) {
      return null;
    }

    return { start: -1, from, to, initFrom: from, initTo: to };
  }

  state: SwiperRatingState = { from: -1, to: -1 };

  width: number = 23;
  left!: number;
  start!: number;
  marker: any = null;

  private pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => true,
    onPanResponderStart: ev => this.updateFrom(ev.nativeEvent.pageX),
    onPanResponderMove: ev => this.updateTo(ev.nativeEvent.pageX),
    onPanResponderRelease: () => {
      const from = this.state.from + 1;
      const to = this.state.to + 1;

      this.props.onChange?.({ from, to });
    },
  });

  renderStars = times((index: number) => (
    <Icon
      key={index}
      onLayout={index === 0 ? this.setStarWidth : undefined}
      style={styles.star}
      name='star'
      size={22}
      iconStyle={index >= this.state.from && index <= this.state.to ? 'solid' : 'regular'}
    />
  ));

  getValue(pageX: number) {
    return Math.floor((pageX - this.left) / this.width);
  }

  updateFrom(pageX: number) {
    const from = this.getValue(pageX);

    this.setState({ start: from, from, to: from });
  }

  updateTo(pageX: number) {
    const start = this.state.start ?? 0;
    let from = this.state.start ?? 0;
    let to = Math.floor((pageX - this.left) / this.width);
    const size = this.props.size ?? SIZE;

    if (to >= size) {
      to = size - 1;
    }

    if (to < 0) {
      to = 0;
    }

    if (to < start) {
      [from, to] = [to, start];
    }

    if (this.state.from !== from || this.state.to !== to) {
      this.setState({ from, to });
    }
  }

  render() {
    const { size, style } = this.props;

    return (
      <View style={[styles.container, style]}>
        <Text variant='body' style={styles.text}>
          {formatRating({ from: this.state.from + 1, to: this.state.to + 1 })}
        </Text>

        <View style={styles.stars} {...this.pan.panHandlers} ref={this.setViewRef} onLayout={this.setLayout}>
          {this.renderStars(size ?? SIZE)}
        </View>
      </View>
    );
  }

  setViewRef = (marker: any) => {
    this.marker = marker;
    this.setLayout();
  };

  setLayout = () =>
    this.marker?.measure?.((x: number, y: number, width: number, height: number, pageX: number) => (this.left = pageX));
  setStarWidth = (ev: { nativeEvent: { layout: { width: number } } }) => (this.width = ev.nativeEvent.layout.width);
}

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    color: theme.colors.star,
  },
  stars: {
    flexDirection: 'row',
  },
  text: {
    width: 50,
    color: theme.colors.textPrimary,
  },
}));
