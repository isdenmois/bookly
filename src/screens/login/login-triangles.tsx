import * as React from 'react';
import { Dimensions, View } from 'react-native';
import Triangle from 'react-native-triangle';
import { StyleSheet } from 'react-native-unistyles';

import { loginPalette } from '@/styles';

export class LoginTriangles extends React.PureComponent<any> {
  width: number = 0;
  height: number = 0;

  constructor(props: any) {
    super(props);

    const { height, width } = Dimensions.get('window');

    this.height = height;
    this.width = width;
  }

  render() {
    const { height, width } = this,
      widthStep = width / 1.5,
      heightStep = height / 5;

    return (
      <View style={styles.background}>
        <Triangle
          width={width * 2}
          height={height}
          direction='up-left'
          color={loginPalette.tealLight}
          style={[styles.triangle, { left: -widthStep / 2 }]}
        />
        <Triangle
          width={width * 2}
          height={height}
          direction='up-left'
          color={loginPalette.tealDark}
          style={[styles.triangle, { left: -widthStep }]}
        />
        <Triangle
          width={width * 2}
          height={height}
          direction='up-left'
          color={loginPalette.navy}
          style={[styles.triangle, { left: -width }]}
        />
        <Triangle
          width={width * 2}
          height={height}
          direction='down-left'
          color={loginPalette.teal}
          style={[styles.triangle, { top: heightStep }]}
        />
        <Triangle
          width={width * 2}
          height={height}
          direction='down-right'
          color={loginPalette.orange}
          style={[styles.triangle, { left: -widthStep / 2 }]}
        />
        <Triangle
          width={width * 2}
          height={height}
          direction='down-left'
          color={loginPalette.mint}
          style={[styles.triangle, { top: height * 0.7 }]}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  background: {
    zIndex: -1,
    position: 'absolute',
  },
  triangle: {
    position: 'absolute',
  },
});
