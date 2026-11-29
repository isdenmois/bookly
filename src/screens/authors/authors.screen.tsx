import { Component } from 'react';
import { FlatList } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Q, type Query } from '@nozbe/watermelondb';
import withObservables from '@nozbe/with-observables';

import { Screen, SearchBar } from '@/components';
import { EmptyResult } from '@/components/fetcher';
import { SafeAreaTop } from '@/components/safe-area-top';
import type { MainScreenProps } from '@/navigation/routes';
import { MainRoutes } from '@/navigation/routes';
import { database, t } from '@/services';
import type Author from '@/store/author';

import { AuthorItem } from './components/author-item';

type OwnProps = MainScreenProps<MainRoutes.Authors>;

type Props = OwnProps & {
  authors: Author[];
};

interface State {
  query: string;
}

const withAuthors = withObservables<OwnProps, { authors: Query<Author> }>([], () => ({
  authors: database.collections.get<Author>('authors').query(Q.where('fav', true)),
}));

class AuthorsScreenClass extends Component<Props, State> {
  state: State = { query: '' };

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

        <FlatList
          contentContainerStyle={styles.scroll}
          data={this.props.authors}
          keyExtractor={this.key}
          renderItem={this.renderItem}
          ListEmptyComponent={Empty}
        />
      </Screen>
    );
  }

  renderItem = ({ item }: { item: Author }) => {
    return <AuthorItem author={item} />;
  };

  key(item: Author) {
    return item.id;
  }
  setQuery = (query: string) => this.setState({ query });
  search = () => {
    this.props.navigation.push(MainRoutes.AuthorSearch, { query: this.state.query });
    this.setState({ query: '' });
  };
  goBack = () => this.props.navigation.goBack();
}

export const AuthorsScreen = withAuthors(AuthorsScreenClass);

function Empty() {
  return <EmptyResult text='authors.no-added' />;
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
