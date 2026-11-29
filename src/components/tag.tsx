import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '@/components/icon';
import { t } from '@/services';

interface Props {
  title: string;
  selected?: boolean;
  outline?: boolean;
  icon?: string;
  onPress?: () => void;
}

function TagComponent({ title, selected, outline, icon, onPress }: Props) {
  const Wrapper: any = onPress && !selected ? TouchableOpacity : View;
  const wraperStyle = [styles.wrapper, outline ? styles.outline : null, selected ? styles.selected : null];

  return (
    <Wrapper style={wraperStyle} onPress={onPress}>
      <Text style={styles.text}>{t(title)}</Text>
      {!!icon && <Icon style={styles.icon} name={icon} size={14} color='textBody' />}
    </Wrapper>
  );
}

export const Tag = React.memo(TagComponent);

const styles = StyleSheet.create(theme => ({
  wrapper: {
    backgroundColor: theme.colors.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginRight: 10,
    marginBottom: 10,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  outline: {
    backgroundColor: null,
    borderColor: theme.colors.surfaceAlt,
    borderWidth: 1,
  },
  selected: {
    backgroundColor: theme.colors.surfaceAlt,
  },
  text: {
    color: theme.colors.textBody,
    fontSize: 14,
    lineHeight: 16,
  },
  icon: {
    marginLeft: 5,
  },
}));
