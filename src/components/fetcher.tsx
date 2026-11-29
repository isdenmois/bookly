import type { ReactNode } from 'react';
import React from 'react';
import { FlatList, SectionList, Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Model } from '@nozbe/watermelondb';
import { Q } from '@nozbe/watermelondb';
import _ from 'lodash';
import type { Subscription } from 'rxjs/internal/Subscription';

import { t } from '@/services';
import { database } from '@/store';
import { ScrollToTopContext } from '@/utils/scroll-to-top';

import { ActivityIndicator } from './activity-indicator';
import { Button } from './button';
import { Text as AppText } from './text';

const OMIT_FIELDS = [
  'children',
  'observe',
  'error',
  'empty',
  'emptyText',
  'useFlatlist',
  'contentContainerStyle',
  'collection',
  'sort',
  'setScrollTop',
  'observeColumns',
  'onLoad',
  'onModelUpdated',
];

type ListItemRender<Item> = (item: Item, index: number) => ReactNode;
type DataRender<Item> = (item: Item, index: number) => ReactNode;
interface GroupBy {
  field: string;
  title: string;
  sort: any;
}

type Props<P = {}, Item = any> = {
  api: (props: P) => Promise<any>;
  children: ListItemRender<Item> | DataRender<Item>;
  empty?: React.ComponentType<{ text?: string }>;
  observe?: string[];
  renderResult?: DataRender<any>;
  emptyText?: string;
  useFlatlist?: boolean;
  contentContainerStyle?: any;
  onLoad?: (data: any, append: boolean) => boolean;
  onModelUpdated?: (data: any) => void;
  selected?: any;
  collection?: 'books' | 'authors' | 'reviews';
  sort?: string;
  groupBy?: GroupBy;
  additional?: Item[];
  notSendRequest?: boolean;
  observeColumns?: string[];
} & Omit<P, 'page'>;

interface State {
  data: any;
  isLoading: boolean;
  error: unknown;
}

export class Fetcher<Params = {}, Item = any> extends React.PureComponent<Props<Params, Item>, State> {
  static defaultProps: Partial<Props<any, any>> = {
    empty: EmptyResult,
    emptyText: 'Ничего не найдено',
  };

  static contextType = ScrollToTopContext;
  declare context: { scroll: () => void; setScroll: (node: any) => void };

  page = 1;

  state: State = {
    data: null,
    isLoading: true,
    error: null,
  };

  subscription: Subscription | null = null;
  appending: boolean = false;

  renderItem: any;

  isPropsChanged(prevProps: Props<Params, Item>) {
    let current: object;
    let prev: object;

    if (this.props.observe) {
      current = _.pick(this.props, this.props.observe);
      prev = _.pick(prevProps, this.props.observe);
    } else {
      current = _.omit(this.props, OMIT_FIELDS);
      prev = _.omit(prevProps, OMIT_FIELDS);
    }

    return !_.isEqual(current, prev);
  }

  componentDidMount() {
    this.fetchData();
  }

  componentDidUpdate(prevProps: Props<Params, Item>) {
    if (this.isPropsChanged(prevProps)) {
      this.fetchData();
    }

    if (prevProps.sort !== this.props.sort) {
      this.setState({ data: getSortedData(this.state.data, this.props.sort) });
    }
  }

  componentWillUnmount() {
    this.unsubscribe();
  }

  render() {
    if (this.state.isLoading && !this.appending) {
      return <ActivityIndicator style={styles.loading} size='large' />;
    }

    if (this.state.error) {
      return this.renderError();
    }

    if (_.isEmpty(this.state.data) && _.isEmpty(this.props.additional)) {
      return this.renderEmpty();
    }

    if (this.props.renderResult) {
      return this.props.renderResult(this.state.data, 0);
    }

    if (Array.isArray(this.state.data)) {
      return this.renderList(this.state.data);
    }

    if (this.state.data.items) {
      return this.renderPagination();
    }

    return this.props.children(this.state.data, 0);
  }

  fetchData(append?: boolean) {
    if (this.props.notSendRequest) {
      return this.setState({ data: [], isLoading: false });
    }

    const sort = this.props.sort;

    this.unsubscribe();
    this.setState({ isLoading: true, data: append ? this.state.data : null, error: null });
    this.appending = !!append;

    this.props
      .api({ ...this.props, page: this.page } as Params & { page: number })
      .then(data => {
        if (this.props.onLoad) {
          const isBreak = this.props.onLoad(data, !!append);

          if (isBreak) {
            return Promise.reject(false);
          }
        }

        return data;
      })
      .then(
        (data: any) =>
          new Promise<void>(resolve =>
            this.setState({ data: append ? this.append(data) : getSortedData(data, sort) }, () => resolve()),
          ),
      )
      .then(() => this.mapDatabase())
      .catch(error => error !== false && this.setState({ isLoading: false, error }));
  }

  renderEmpty() {
    const Component = this.props.empty || EmptyResult;

    return <Component text={this.props.emptyText} />;
  }

  renderError() {
    const error = this.state.error;

    return <Text>{error instanceof Error ? error.toString() : JSON.stringify(error)}</Text>;
  }

  renderList(list: any[], footer?: React.ReactElement | null) {
    if (this.props.additional) {
      list = list.concat(this.props.additional);
    }

    if (!this.props.useFlatlist) {
      const res = _.map(list, (item, index) => this.props.children(item, index));

      return footer ? res.concat(footer) : res;
    }

    if (!this.renderItem) {
      this.renderItem = (row: any) => this.props.children(row.item, row.index);
    }

    const renderItem = this.renderItem;

    if (this.props.groupBy) {
      const { field, sort, title } = this.props.groupBy;
      list = _.map(_.groupBy(list, field), (data, id) => ({ id, data, title: data[0][title] }));
      list = _.orderBy(list, sort);

      return (
        <SectionList
          contentContainerStyle={this.props.contentContainerStyle}
          sections={list}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          ref={this.context.setScroll}
        />
      );
    }

    return (
      <FlatList
        contentContainerStyle={this.props.contentContainerStyle}
        data={list}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListFooterComponent={footer ?? undefined}
        ref={this.context.setScroll}
      />
    );
  }

  renderPagination() {
    if (_.isEmpty(this.state.data.items)) {
      return this.renderEmpty();
    }
    let footer = null;

    if (this.state.data.total && this.state.data.items.length < this.state.data.total) {
      footer = (
        <View key='load-more' style={styles.loadMore}>
          {this.state.isLoading && <ActivityIndicator size='large' />}
          {!this.state.isLoading && <Button label='Загрузить еще' onPress={this.loadMore} />}
        </View>
      );
    }

    return this.renderList(this.state.data.items, footer);
  }

  append(data: any) {
    const items = this.state.data.items.concat(data.items);

    return { items, total: data.total };
  }

  loadMore = () => {
    this.page++;
    this.fetchData(true);
  };

  mapModelsToData = (models: Model[]) => {
    const data = mapData(this.state.data, (i: any) => {
      const model = findModel(i, models);

      if (model) {
        model.__orig = i;
      }

      return model || i._orig || i;
    });

    this.props.onModelUpdated?.(data);
    this.setState({ isLoading: false, data });
  };

  unsubscribe() {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
  }

  mapDatabase() {
    if (this.state.data && this.props.collection) {
      this.subscribe();
    } else {
      this.setState({ isLoading: false });
    }
  }

  subscribe() {
    const query = database.collections
      .get<Model>(this.props.collection as string)
      .query(Q.where('id', Q.oneOf(getIds(this.state.data))));
    const observable = this.props.observeColumns
      ? query.observeWithColumns(this.props.observeColumns)
      : query.observe();

    this.subscription = observable.subscribe(this.mapModelsToData) as any;
  }
}

function getIds(data: any) {
  if (_.isArray(data)) {
    return data.map((row: any) => row.id);
  }

  if (_.isArray(data.items)) {
    return data.items.map((row: any) => row.id);
  }

  return [data.id];
}

function renderSectionHeader({ section: { title } }: any): React.ReactElement {
  return <Text style={styles.section}>{capitalize(title)}</Text>;
}

function mapData(data: any, it: (value: any) => any) {
  if (_.isArray(data)) {
    return data.map(it);
  }

  if (_.isArray(data.items)) {
    return { ...data, items: data.items.map(it) };
  }

  return it(data);
}

function capitalize(value?: string) {
  return value && value[0].toUpperCase() + value.slice(1);
}

function findModel(item: any, models: any[]) {
  const record: any = _.find(models, { id: item.id });

  if (record) {
    _.defaults(record, _.omit(item, ['_orig']));
    record._orig = item;
    item._orig = null;
  }

  return record;
}

function keyExtractor(row: { id: string }) {
  return row.id.toString();
}

function getSortedData(data: any, sort?: string) {
  if (!sort) {
    return data;
  }

  if (Array.isArray(data)) {
    return order(data, sort);
  }

  if (data && !data.total) {
    return {
      items: order(data.items, sort),
    };
  }

  return data;
}

function order(array: any[], sort: string) {
  if (sort.startsWith('-')) {
    return _.orderBy(array, sort.slice(1), 'desc');
  }

  return _.orderBy(array, sort);
}

export function EmptyResult({ text }: { text?: string }) {
  return (
    <View style={styles.container}>
      <AppText variant='title' color='textMuted' style={styles.notFoundText}>
        {t(text || 'Ничего не найдено')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginBottom: 38,
  },
  loading: {
    flex: 1,
    alignSelf: 'center',
  },
  notFoundText: {
    color: theme.colors.textMuted,
  },
  loadMore: {
    alignItems: 'center',
    paddingTop: 15,
  },
  section: {
    paddingHorizontal: 10,
    marginBottom: 10,
    fontSize: 18,
    color: theme.colors.textPrimary,
  },
}));
