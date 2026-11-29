import { type FC, useMemo } from 'react';
import { Path, Svg } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import _ from 'lodash';

const pathCreator = () =>
  _.times(
    7,
    i => `M 0 ${i * 2} l ${15 - i * 2} 0 a 20 20 0 0 1 20 20 l 0 ${184 - 2 * i * 2} a 20 20 0 0 1 -20 20`,
  ).join(' ');

export const BookEdge: FC = () => {
  const d = useMemo(pathCreator, []);
  const { theme } = useUnistyles();

  return (
    <Svg height={224} width={38} style={styles.svg}>
      <Path d={d} fill='transparent' stroke={theme.colors.border} strokeWidth={0.5} />
    </Svg>
  );
};

const styles = StyleSheet.create(theme => ({
  svg: {
    marginLeft: -20,
    zIndex: 0,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: theme.colors.surfaceCard,
    elevation: 2,
  },
}));
