import React, { useState, useCallback, useEffect } from 'react';
import { Text, View } from 'react-native';
import { SearchBar, TouchIcon } from 'components';
import { t } from 'services';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  search: string;
  onChange: (search: string) => void;
}

export function BookSelectHeader(props: Props) {
  const [opened, setOpened] = useState(false);
  const [value, setValue] = useState('');
  const openSearch = useCallback(() => setOpened(true), []);
  const toSearch = useCallback(() => {
    setOpened(false);

    if (props.search !== value) {
      props.onChange(value);
    }
  }, [value, props.search]);

  useEffect(() => {
    setValue(props.search);
  }, [props.search]);

  const title = props.search || t('modal.select-book');

  return (
    <View style={styles.container}>
      {!opened && (
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      )}
      {!opened && <TouchIcon name='search' size={20} onPress={openSearch} color='textSecondary' />}
      {opened && (
        <SearchBar
          autoFocus
          style={styles.searchBar}
          value={value}
          onChange={setValue}
          onSearch={toSearch}
          onClose={toSearch}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  searchBar: {
    flex: 1,
    height: 40,
    marginTop: 10,
  },
  title: {
    flex: 1,
    fontSize: 20,
    color: theme.colors.textPrimary,
    paddingVertical: 12,
    fontFamily: theme.fonts.medium,
  },
}));
