import type React from 'react';
import type { FC } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '@/components/text';

type Props = {
  children?: React.ReactNode;
  title: string;
  onPress?: () => void;
  onLongPress?: () => void;
  onTitlePress?: () => void;
};

export const Tile: FC<Props> = ({ title, onPress, onLongPress, onTitlePress, children }) => {
  const Wrapper: any = onPress ? TouchableOpacity : View;

  return (
    <Wrapper style={styles.box} onPress={onPress} onLongPress={onLongPress}>
      <Text variant='tile' color='textSubtle' style={styles.title} onPress={onTitlePress}>
        {title}
      </Text>
      {children}
    </Wrapper>
  );
};

const styles = StyleSheet.create(theme => ({
  box: {
    backgroundColor: theme.colors.surfaceCard,
    marginHorizontal: 8,
    marginTop: 16,
    padding: 16,
    elevation: 2,
    borderRadius: 10,
    flex: 1,
  },
  title: {
    justifyContent: 'center',
    textAlign: 'center',
  },
}));
