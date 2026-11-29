import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Fetcher, Screen } from '@/components';
import type { MainRoutes, MainScreenProps } from '@/navigation/routes';
import { api } from '@/services';
import type { Edition } from '@/services/api/fantlab/editions';
import { withScroll } from '@/utils/scroll-to-top';

import { EditionCard } from './components/edition-card';
import { EditionsSort } from './components/editions-sort';

type Props = MainScreenProps<MainRoutes.Editions>;

class EditionsListScreenClass extends React.Component<Props> {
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

  setSort = (sort: string) => this.setState({ sort });

  renderEditionsList = (edition: Edition) => {
    return (
      <EditionCard key={edition.id} edition={edition} translators={this.props.route.params.translators[edition.id]} />
    );
  };
}

export const EditionsListScreen = withScroll(EditionsListScreenClass);

const groupBy = {
  field: 'lang_code',
  title: 'lang',
  sort: [(e: { id: string | number }) => (e.id === 'ru' ? 0 : 1), 'title'],
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
  },
  scroll: {
    paddingBottom: 15,
  },
});
