import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Insets } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { t } from 'services';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  numberOfLines?: number;
  children: React.ReactNode;
  onShrink?: () => void;
}

const hitSlop: Insets = { top: 20, right: 20, bottom: 20, left: 20 };

export function ExpandableText(props: Props) {
  const { numberOfLines = 3 } = props;

  const [expanded, setExpanded] = useState(false);
  const toggleExpanded = useCallback(() => {
    if (expanded && props.onShrink) {
      props.onShrink();
    }
    setExpanded(!expanded);
  }, [expanded]);
  const lines = expanded ? null : numberOfLines;
  const onTextPress = expanded ? null : toggleExpanded;

  return (
    <View style={styles.container}>
      <View style={{ flex: 1 }}>
        <Text style={styles.body} numberOfLines={lines} onPress={onTextPress}>
          {props.children}
        </Text>

        <TouchableOpacity onPress={toggleExpanded} hitSlop={hitSlop}>
          <Text style={styles.toggleText}>{t(expanded ? 'common.collapse' : 'common.read-more')}</Text>
        </TouchableOpacity>
      </View>

      {expanded && (
        <TouchableOpacity onPress={toggleExpanded} style={styles.up}>
          <Icon name='chevron-up' />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
  },
  up: {
    width: 20,
    marginLeft: 10,
    backgroundColor: theme.colors.surfaceAlt,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: 7,
  },
  body: {
    color: theme.colors.textBody,
    marginTop: 10,
  },
  toggleText: {
    paddingVertical: 5,
    textAlign: 'right',
    color: theme.colors.textLink,
  },
}));
