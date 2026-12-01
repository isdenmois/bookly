import { memo, useContext, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { getNavigation, t } from '@/services';
import { ScrollToTopContext } from '@/utils/scroll-to-top';
import { useEvent } from '@/utils/use-event';

import { SearchBar } from './search-bar';
import { TouchIcon } from './touch-icon';

interface Props {
  title: string;
  query?: string;
  right?: string;
  onRight?: () => void;
  onSearch?: (value: string) => void;
}

export function headerRightButton(name: string, onPress: () => void) {
  return ({ tintColor }: { tintColor?: string }) => (
    <TouchIcon name={name} size={18} color={tintColor} onPress={onPress} paddingHorizontal={16} />
  );
}

export const headerBackImage = ({ tintColor }: { tintColor?: string }) => (
  <TouchIcon
    name='arrow-left'
    size={18}
    color={tintColor}
    onPress={goBack}
    onLongPress={goToHome}
    paddingHorizontal={11}
  />
);

export const ScreenHeader = memo((props: Props) => {
  const { scroll } = useContext(ScrollToTopContext);
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setQuery(props.query ?? '');
    setSearch(false);
  }, [props.query]);

  const openSearch = useEvent(() => setSearch(true));
  const clearSearch = useEvent(() => props.onSearch?.(''));
  const onSearch = useEvent(() => props.onSearch?.(query));

  if (search) {
    return (
      <SearchBar
        autoFocus
        // margins in `searchHeader` are replaced by the inset, so add the old top gap back
        style={[styles.searchHeader, { marginTop: insets.top + 5 }]}
        value={query}
        placeholder={t('common.search-by-title')}
        onChange={setQuery}
        onSearch={onSearch}
        onBack={goBack}
        onClose={clearSearch}
      />
    );
  }

  return (
    // paddingTop in `header` is replaced by the inset, so add the old top gap back
    <View style={[styles.header, { paddingTop: insets.top + 5 }]}>
      <TouchIcon
        name='arrow-left'
        size={18}
        color='textPrimary'
        onPress={goBack}
        onLongPress={goToHome}
        testID='goBackButton'
      />
      <Text style={styles.title} onPress={scroll}>
        {t(props.title)}
      </Text>
      {props.onSearch && <TouchIcon name='search' size={24} color='textPrimary' onPress={openSearch} />}
      {!props.onSearch && <View style={styles.noSearch} />}
      {props.right && props.onRight && (
        <TouchIcon name={props.right} size={24} color='textPrimary' onPress={props.onRight} />
      )}
    </View>
  );
});

function goBack() {
  getNavigation().pop();
}

function goToHome() {
  getNavigation().popToTop();
}

const styles = StyleSheet.create(theme => ({
  searchHeader: {
    marginVertical: 5,
    marginHorizontal: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  title: {
    flex: 1,
    marginRight: 44,
    fontSize: 24,
    textAlign: 'center',
    color: theme.colors.textPrimary,
    marginLeft: 20,
  },
  noSearch: {
    width: 24,
    height: 25,
  },
}));
