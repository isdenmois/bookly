import { Component } from 'react';
import { StyleSheet } from 'react-native-unistyles';

import { Fetcher, Screen, SearchBar } from '@/components';
import { SafeAreaTop } from '@/components/safe-area-top';
import type { MainRoutes, MainScreenProps } from '@/navigation/routes';
import { api, t } from '@/services';
import type Author from '@/store/author';

import { AuthorItem } from './components/author-item';

type Props = MainScreenProps<MainRoutes.AuthorSearch>;

interface State {
  query: string;
  q: string;
}

export class AuthorSearchScreen extends Component<Props, State> {
  state: State = { query: this.props.route.params.query, q: this.props.route.params.query };

  observeColumns = ['fav'];

  render() {
    return (
      <Screen safeBottom>
        <SafeAreaTop style={styles.header}>
          <SearchBar
            value={this.state.query}
            placeholder={t('nav.authors')}
            onChange={this.setQuery}
            onSearch={this.search}
            onBack={this.goBack}
          />
        </SafeAreaTop>
        <Fetcher
          contentContainerStyle={styles.scroll}
          api={api.authors}
          q={this.state.q}
          collection='authors'
          emptyText='authors.not-found'
          observeColumns={this.observeColumns}
          useFlatlist
        >
          {this.renderResult}
        </Fetcher>
      </Screen>
    );
  }

  renderResult = (author: Author) => <AuthorItem author={author} />;

  setQuery = (query: string) => this.setState({ query });
  search = () => {
    this.setState({ q: this.state.query });
  };
  goBack = () => this.props.navigation.goBack();
}

const styles = StyleSheet.create({
  header: {
    marginVertical: 10,
    marginHorizontal: 10,
  },
  scroll: {
    paddingHorizontal: 10,
  },
});
