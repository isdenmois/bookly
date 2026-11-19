import React, { memo } from 'react';
import { View } from 'react-native';
import _ from 'lodash';
import { Tag } from 'components';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  sort: string;
  onChange: (sort: string) => void;
}

const sorts = {
  '-year': 'year',
  year: 'year',
  '-copies': 'common.copies',
  copies: 'common.copies',
};

export const EditionsSort = memo(({ sort, onChange }: Props) => {
  return (
    <View style={styles.container}>
      {_.map(sorts, (title, key) => (
        <Tag
          key={key}
          title={title}
          icon={key[0] === '-' ? 'sort-alpha-up' : 'sort-alpha-down'}
          selected={sort === key}
          onPress={() => onChange(key)}
          outline
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
});
