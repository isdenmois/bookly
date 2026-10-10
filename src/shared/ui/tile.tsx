import React, { FC } from 'react';
import { StyleSheet } from 'react-native';
import { Box, Text, TouchableBox } from 'components/theme';

type Props = {
  children?: React.ReactNode;
  title: string;
  onPress?: () => void;
  onLongPress?: () => void;
  onTitlePress?: () => void;
};

export const Tile: FC<Props> = ({ title, onPress, onLongPress, onTitlePress, children }) => {
  const Wrapper = onPress ? TouchableBox : Box;

  return (
    <Wrapper backgroundColor='tile' mx={1} mt={2} p={2} style={s.box} onPress={onPress} onLongPress={onLongPress}>
      <Text variant='tile' style={s.title} onPress={onTitlePress}>
        {title}
      </Text>
      {children}
    </Wrapper>
  );
};

const s = StyleSheet.create({
  box: {
    elevation: 2,
    borderRadius: 10,
    flex: 1,
  },
  title: {
    justifyContent: 'center',
    textAlign: 'center',
  },
});
