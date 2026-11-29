import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import { SearchBar, Tag } from '@/components';
import { ActivityIndicator } from '@/components/activity-indicator';
import { SafeAreaTop } from '@/components/safe-area-top';
import { MainRoutes, ModalRoutes } from '@/navigation/routes';
import { livelib } from '@/screens/search/search.screen';
import { api, getNavigation, openModal } from '@/services';
import { t } from '@/services/i18n';

interface State {
  query: string;
  fetching: boolean;
  source: 'FantLab' | 'LiveLib';
}

export class HomeSearchScreen extends React.Component<any, State> {
  state: State = { query: '', fetching: false, source: 'FantLab' };

  render() {
    const { fetching, query, source } = this.state;

    if (fetching) {
      return <ActivityIndicator />;
    }

    return (
      <SafeAreaTop style={styles.container}>
        <SearchBar
          style={styles.search}
          placeholder={t('home.search')}
          value={query}
          actionIcon='barcode'
          autoFocus
          onChange={this.queryChange}
          onSearch={this.onSearch}
          onAction={this.scan}
        />

        <View style={styles.tags}>
          <Tag title='FantLab' selected={source === 'FantLab'} onPress={this.setFantLab} outline />
          <Tag title='LiveLib' selected={source === 'LiveLib'} onPress={this.setLiveLib} outline />
        </View>
      </SafeAreaTop>
    );
  }

  queryChange = (query: string) => this.setState({ query });

  setFantLab = () => this.setState({ source: 'FantLab' });
  setLiveLib = () => this.setState({ source: 'LiveLib' });

  onSearch = async () => {
    let screen = MainRoutes.Search;
    let params: any = { query: this.state.query.trim(), source: this.state.source };

    if (isISBN(params.query)) {
      this.setState({ fetching: true });

      [screen, params] = await this.isbnSearch(params.query);

      this.setState({ fetching: false });
    }

    getNavigation().push(screen, params);

    setTimeout(() => {
      this.props.navigation.jumpTo('main');
    }, 500);
  };

  async isbnSearch(query: string): Promise<[MainRoutes, any]> {
    try {
      const works = await searchWorkIds(query);

      if (works.length === 1) {
        return [MainRoutes.Details, works[0]];
      }

      if (works.length > 0) {
        return [MainRoutes.WorkList, { works, title: 'Поиск по ISBN' }];
      }
    } catch (e) {
      console.warn(String(e));
    }

    return [MainRoutes.Search, { query, source: livelib, paper: true }];
  }

  scan = () => {
    const onScan = (query: string) => this.setState({ query }, this.onSearch);

    openModal(ModalRoutes.ScanIsbn, { onScan });
  };
}

type IsbnWork = { bookId: string; extra: { thumbnail: string; paper: boolean; title?: string } };

async function searchWorkIds(q: string): Promise<IsbnWork[]> {
  const works: IsbnWork[] = [];

  try {
    const editions = await api.searchEditions(q);

    for (let i = 0; i < editions?.length; i++) {
      const editionId = String(editions[i].edition_id);
      const extra = { thumbnail: editionId, paper: true, title: editions[i].name?.replace(/\[(.+?)\]/g, '') };

      const workId = editions[i].name?.match(/\[work=(\d+)\]/)?.[1];

      if (workId) {
        works.push({ bookId: workId, extra });
        continue;
      }

      await sleep(1000);
      delete extra.title;

      const edition = await api.edition(editionId);

      _.map(edition.content, (s: string) => {
        const editionWorkId = s.match(/\/work(\d+)/)?.[1];

        if (editionWorkId) {
          works.push({ bookId: editionWorkId, extra });
        }
      });
    }
  } catch (e) {
    console.warn(String(e));
  }

  return _.uniqBy(works, 'bookId');
}

function sleep(t: number) {
  return new Promise<void>(r => setTimeout(r, t));
}

function isISBN(query: string) {
  return query.match(/^\d+$/);
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  // SafeAreaTop appends `paddingTop: insets.top` to the container, so the pre-migration
  // top gap (old `pt={2}`) must live below the inset, not inside the container style.
  search: {
    marginTop: 16,
  },
  tags: {
    flexDirection: 'row',
    marginTop: 16,
  },
});
