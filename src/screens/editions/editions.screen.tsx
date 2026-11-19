import React from 'react';
import { View } from 'react-native';
import { api } from 'services';
import { Fetcher, Screen } from 'components';
import { withScroll } from 'utils/scroll-to-top';
import { Edition } from 'services/api/fantlab/editions';
import { EditionsSort } from './components/editions-sort';
import { EditionCard } from './components/edition-card';
import { MainRoutes, MainScreenProps } from 'navigation/routes';
import { StyleSheet } from 'react-native-unistyles';

type Props = MainScreenProps<MainRoutes.Editions>;

@withScroll
export class EditionsListScreen extends React.Component<Props> {
  state = { sort: '-year' };
  e = this.props.route.params.editionIds.join(',');

  render() {
    const count = this.props.route.params.editionIds.length;

    return (
      <Screen safeBottom>
        <View style={styles.container}>
          {count > 1 && <EditionsSort sort={this.state.sort} onChange={this.setSort} />}
        </View>

        <Fetcher
          contentContainerStyle={styles.scroll}
          api={api.editions}
          e={this.e}
          sort={this.state.sort}
          groupBy={groupBy}
          useFlatlist
        >
          {this.renderEditionsList}
        </Fetcher>
      </Screen>
    );
  }

  setSort = sort => this.setState({ sort });

  renderEditionsList = (edition: Edition) => {
    return (
      <EditionCard key={edition.id} edition={edition} translators={this.props.route.params.translators[edition.id]} />
    );
  };
}

const groupBy = {
  field: 'lang_code',
  title: 'lang',
  sort: [e => (e.id === 'ru' ? 0 : 1), 'title'],
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
  },
  scroll: {
    paddingBottom: 15,
  },
});
