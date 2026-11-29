import React from 'react';
import { View } from 'react-native';
import { type EdgeInsets, SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { BookItem, Button, Fetcher, Icon, Screen, SearchBar } from '@/components';
import { SafeAreaTop } from '@/components/safe-area-top';
import type { MainScreenProps } from '@/navigation/routes';
import { MainRoutes } from '@/navigation/routes';
import { api } from '@/services';
import type { SearchBooksResult } from '@/services/api/fantlab/search-books';
import type { LiveLibSearchResult } from '@/services/api/livelib/books-search';
import type Book from '@/store/book';

type Props = MainScreenProps<MainRoutes.Search>;

interface State {
  q: string;
  query: string;
  source: 'FantLab' | 'LiveLib';
}

export const fantlab = 'FantLab';
export const livelib = 'LiveLib';

export class SearchScreen extends React.Component<Props, State> {
  static contextType = SafeAreaInsetsContext;
  declare context: EdgeInsets | null;

  state: State = {
    q: this.props.route.params.query,
    query: this.props.route.params.query,
    source: this.props.route.params.source || fantlab,
  };

  render() {
    const apiProp = this.state.source === fantlab ? api.searchBooks : api.lBooksSearch;

    return (
      <Screen testID='searchScreen' safeBottom>
        <SafeAreaTop style={styles.header}>
          <SearchBar value={this.state.query} onChange={this.setQuery} onSearch={this.search} onBack={this.goBack} />
        </SafeAreaTop>
        <Fetcher
          contentContainerStyle={styles.scroll}
          api={apiProp}
          q={this.state.q}
          collection='books'
          emptyText='Книги не найдены'
          useFlatlist
          onLoad={this.checkLoad}
        >
          {this.renderResult}
        </Fetcher>

        <View style={[styles.buttonContainer, { bottom: 10 + (this.context?.bottom ?? 0) }]}>
          <Button
            label={this.state.source}
            onPress={this.toggleSearchSource}
            icon={<Icon name='globe' size={18} color='textPrimary' />}
            style={styles.button}
            textStyle={styles.buttonText}
            testID='sourceToggler'
            textTestID='sourceTogglerText'
          />
        </View>
      </Screen>
    );
  }

  renderResult = (book: Book) => {
    let extra: { paper: true } | undefined;
    if (this.props.route.params.paper && !book.status) {
      book.paper = true;
      extra = { paper: true };
    }

    return <BookItem key={book.id} book={book} fantlabId={this.props.route.params.fantlabId} extra={extra} />;
  };

  toggleSearchSource = () => this.setState({ source: this.state.source === fantlab ? livelib : fantlab });

  checkLoad = (data: SearchBooksResult | LiveLibSearchResult, append: boolean): boolean => {
    // Ничего не найдено -- выходим
    if (append || !data?.items?.length) return false;
    // Найдено больше 1 -- выходим
    if (!this.props.route.params.forceOpen && data.items.length > 1) return false;
    // Изменяли параметры поиска -- выходим
    if (this.props.route.params.query !== this.state.q) return false;
    if (this.props.route.params.source !== this.state.source) return false;

    const foundOne = data.items.length === 1;
    const item = data.items.find((i: { id: string; title: string }) => isEqual(i.title, this.state.q, foundOne));

    if (item) {
      this.props.navigation.replace(MainRoutes.Details, {
        bookId: item.id,
        fantlabId: this.props.route.params.fantlabId,
      });
      return true;
    }

    return false;
  };
  goBack = () => this.props.navigation.goBack();
  setQuery = (query: string) => this.setState({ query });
  search = () => this.setState({ q: this.state.query });
}

const e = /ё/gi;

function isEqual(a: string, b: string, withStartsWith: boolean) {
  if (a === b) return true;
  if (!a || !b) return false;
  a = a.replace(e, 'е').toLowerCase();
  b = b.replace(e, 'е').toLowerCase();

  if (withStartsWith) {
    return a.startsWith(b);
  }

  return a === b;
}

const styles = StyleSheet.create(theme => ({
  header: {
    marginVertical: 10,
    marginHorizontal: 10,
  },
  scroll: {
    paddingHorizontal: 10,
    paddingBottom: 60,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  button: {
    backgroundColor: theme.colors.inputBackground,
    elevation: 3,
  },
  buttonText: {
    color: theme.colors.textPrimary,
  },
}));
