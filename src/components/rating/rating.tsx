import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { times } from 'rambdax';

import { Icon } from '@/components/icon';
import { Text } from '@/components/text';

const SIZE = 10;

interface RatingProps {
  value: number;
  size?: number;
  scale?: number;
  starSize?: number;
  textStyle?: StyleProp<TextStyle>;
  onChange?: (value: number) => void;
}

export class Rating extends React.PureComponent<RatingProps> {
  static defaultProps: Partial<RatingProps> = { size: SIZE, starSize: 12 };

  renderStars = times((index: number) => (
    <Icon
      key={index}
      size={this.props.starSize ?? 12}
      style={styles.star}
      iconStyle={this.isSolid(index) ? 'solid' : 'regular'}
      name={this.value(index)}
    />
  ));

  render() {
    const { value, size, scale } = this.props;

    return (
      <View style={styles.container}>
        {this.renderStars(scale ?? size ?? 0)}

        <Text variant='body' style={[styles.text, this.props.textStyle]}>
          {value} / {size}
        </Text>
      </View>
    );
  }

  isSolid(index: number) {
    const max = this.props.scale ?? this.props.size ?? SIZE;

    return (index * (this.props.size ?? SIZE)) / max < this.props.value;
  }

  value(index: number) {
    const max = this.props.scale ?? this.props.size ?? SIZE,
      scale = (this.props.size ?? SIZE) / max,
      value = this.props.value / scale;

    if (index < value && Math.floor(value) === index) {
      return 'star-half-alt';
    }

    return 'star';
  }
}

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    color: theme.colors.star,
  },
  text: {
    marginLeft: 10,
  },
}));
