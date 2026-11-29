import { memo } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Tag } from '@/components';
import { useEvent } from '@/utils/use-event';

interface Props {
  sort: string;
  onChange: (sort: string) => void;
}

const sorts: Record<string, string> = {
  '-year': 'year',
  year: 'year',
  '-copies': 'common.copies',
  copies: 'common.copies',
};

interface SortTagProps {
  sortKey: string;
  selected: boolean;
  onSelect: (key: string) => void;
}

const SortTag = memo(({ sortKey, selected, onSelect }: SortTagProps) => (
  <Tag
    title={sorts[sortKey]}
    icon={sortKey[0] === '-' ? 'sort-alpha-up' : 'sort-alpha-down'}
    selected={selected}
    onPress={() => onSelect(sortKey)}
    outline
  />
));

export const EditionsSort = memo(({ sort, onChange }: Props) => {
  const select = useEvent((key: string) => onChange(key));

  return (
    <View style={styles.container}>
      {Object.keys(sorts).map(key => (
        <SortTag key={key} sortKey={key} selected={sort === key} onSelect={select} />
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
