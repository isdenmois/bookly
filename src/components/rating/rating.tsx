import React from 'react';
import { times } from 'rambdax';
import { View, TextStyle } from 'react-native';
import { Icon } from 'components/icon';
import { Text } from 'components/text';
import { StyleSheet } from 'react-native-unistyles';

const SIZE = 10;

interface RatingProps {
  value: number;
  size?: number;
  scale?: number;
  starSize?: number;
  textStyle?: TextStyle;
  onChange?: (value: number) => void;
}

export class Rating extends React.PureComponent<RatingProps> {
  static defaultProps: Partial<RatingProps> = { size: SIZE, starSize: 12 };

  renderStars = times(index => (
    <Icon
      key={index}
      size={this.props.starSize}
      style={styles.star}
      solid={this.isSolid(index)}
      name={this.value(index)}
    />
  ));

  render() {
    const { value, size, scale } = this.props;

    return (
      <View style={styles.container}>
        {this.renderStars(scale || size)}

        <Text variant='body' style={[styles.text, this.props.textStyle]}>
          {value} / {size}
        </Text>
      </View>
    );
  }

  isSolid(index) {
    const max = this.props.scale || this.props.size;

    return (index * this.props.size) / max < this.props.value;
  }

  value(index) {
    const max = this.props.scale || this.props.size,
      scale = this.props.size / max,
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
