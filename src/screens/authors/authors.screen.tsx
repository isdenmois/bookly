import React, { Component } from 'react';
import { FlatList } from 'react-native';
import { Q } from '@nozbe/watermelondb';
import withObservables from '@nozbe/with-observables';
import { MainRoutes, MainScreenProps } from 'navigation/routes';
import { t, database } from 'services';
import Author from 'store/author';
import { Screen, SearchBar } from 'components';
import { EmptyResult } from 'components/fetcher';
import { AuthorItem } from './components/author-item';
import { StyleSheet } from 'react-native-unistyles';
import { SafeAreaTop } from 'components/safe-area-top';

type Props = MainScreenProps<MainRoutes.Authors> & {
  authors: Author[];
};

interface State {
  query: string;
}

const withAuthors: Function = withObservables(null, () => ({
  authors: database.collections.get('authors').query(Q.where('fav', true)),
}));

@withAuthors
export class AuthorsScreen extends Component<Props, State> {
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
  setQuery = query => this.setState({ query });
  search = () => {
    this.props.navigation.push(MainRoutes.AuthorSearch, { query: this.state.query });
    this.setState({ query: '' });
  };
  goBack = () => this.props.navigation.goBack();
}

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
