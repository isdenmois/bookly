import { Component } from 'react';
import { FlatList, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import { Screen, ScreenHeader, Thumbnail } from '@/components';
import type { MainScreenProps } from '@/navigation/routes';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation, t } from '@/services';
import type { TopRateBook } from '@/types/top-rate';

import { merge } from './top-rate-sort';

type Props = MainScreenProps<MainRoutes.TopRate>;

interface State {
  result: TopRateBook[] | null;
  pair: TopRateBook[] | null;
  pollEnabled: boolean | null;
}

export class TopRateScreen extends Component<Props, State> {
  state: State = {
    result: null,
    pair: null,
    pollEnabled: null,
  };

  match = _.noop;

  compare = (a: TopRateBook, b: TopRateBook) => {
    this.setState({ pair: [a, b], pollEnabled: true });

    return new Promise<0 | 1>(resolve => {
      this.match = resolve;
    }).then(index => {
      this.setState({ pollEnabled: null });
      const pair = this.state.pair;

      return !!pair && pair[index].id === a.id;
    });
  };

  async componentDidMount() {
    const books = this.props.route.params.books;

    if (books.length > 1) {
      const result = await merge(_.shuffle(books), this.compare);
      this.setState({ result, pair: null });
    } else {
      this.setState({ result: books });
    }
  }

  render() {
    const { result, pair, pollEnabled } = this.state;

    if (!result) {
      return (
        <Screen safeBottom>
          {pair && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              <BookMatch book={pair[0]} onSelect={pollEnabled ? this.matchA : undefined} />
              <BookMatch book={pair[1]} onSelect={pollEnabled ? this.matchB : undefined} />
            </View>
          )}
        </Screen>
      );
    }

    if (result.length < 2) {
      return (
        <Screen safeBottom>
          <ScreenHeader title='top.compare' />

          <View style={styles.empty}>
            <Text style={styles.emptyText}>{t('top.empty')}</Text>
          </View>
        </Screen>
      );
    }

    const short = result.length > 5 ? 3 : 2;
    const long = 6;
    const shortTop = result.length > 3 ? result.slice(1, short) : [];
    const longTop = result.length > 10 ? result.slice(short, long) : [];
    const top = t('common.top').toUpperCase();

    return (
      <Screen safeBottom>
        <ScreenHeader title='' />

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={[styles.topText, styles.firstTop]}>{t('top.best')}</Text>
          <BookItem book={result[0]} width={150} height={250} fontSize={18} openable />

          {shortTop.length > 0 && (
            <>
              <Text style={styles.topText}>
                {top} {short > 2 ? `2-${short}` : 2}
              </Text>
              <FlatList
                horizontal
                data={shortTop}
                keyExtractor={b => b.id}
                renderItem={({ item }) => <BookItem book={item} width={100} height={160} fontSize={16} openable />}
              />
            </>
          )}

          {longTop.length > 0 && (
            <>
              <Text style={styles.topText}>
                {top} {short + 1}-{long}
              </Text>
              <FlatList
                horizontal
                data={longTop}
                keyExtractor={b => b.id}
                renderItem={({ item }) => <BookItem book={item} width={65} height={100} fontSize={14} openable />}
              />
            </>
          )}

          <Text style={styles.topText}>{t('all')}</Text>
          <FlatList
            style={styles.all}
            contentContainerStyle={styles.allScroll}
            horizontal
            data={result}
            keyExtractor={b => b.id}
            renderItem={({ item, index }) => (
              <BookItem book={item} width={65} height={100} fontSize={14} n={index + 1} openable />
            )}
          />
        </ScrollView>
      </Screen>
    );
  }

  matchA = () => this.match(0);
  matchB = () => this.match(1);
}

interface BookMatchProps {
  book: TopRateBook;
  onSelect?: () => void;
}

function BookMatch({ book, onSelect }: BookMatchProps) {
  return (
    <TouchableOpacity onPress={onSelect}>
      <BookItem book={book} width={150} height={250} fontSize={16} />
    </TouchableOpacity>
  );
}

interface BookItemProps {
  book: TopRateBook;
  width: number;
  height: number;
  fontSize: number;
  n?: number | null;
  openable?: boolean;
}

function BookItem({ book, width, height, fontSize, n = null, openable = false }: BookItemProps) {
  const Cmp: any = openable ? TouchableOpacity : View;
  const onPress = openable ? () => getNavigation().push(MainRoutes.Details, { bookId: book.id }) : undefined;

  return (
    <Cmp style={[styles.book, { width }]} onPress={onPress}>
      {n !== null && <Text style={styles.n}>#{n}</Text>}
      <Thumbnail
        style={styles.thumbnail}
        width={width}
        height={height}
        title={book.title}
        url={book.thumbnail ?? undefined}
        cache
      />
      <Text style={[styles.title, { fontSize }]} numberOfLines={1}>
        {book.title}
      </Text>
      <Text style={[styles.author, { fontSize }]} numberOfLines={1}>
        {book.author}
      </Text>
    </Cmp>
  );
}

const styles = StyleSheet.create(theme => ({
  scroll: {
    alignItems: 'center',
    marginBottom: 20,
  },
  firstTop: {
    marginTop: 0,
  },
  topText: {
    fontSize: 20,
    color: theme.colors.textPrimary,
    marginTop: 30,
    marginBottom: 10,
    fontFamily: theme.fonts.medium,
  },
  thumbnail: {
    borderRadius: 10,
  },
  title: {
    fontSize: 20,
    color: theme.colors.textPrimary,
    marginTop: 5,
    overflow: 'hidden',
    textAlign: 'center',
    fontFamily: theme.fonts.medium,
  },
  author: {
    fontSize: 20,
    color: theme.colors.textPrimary,
    marginTop: 5,
    overflow: 'hidden',
    textAlign: 'center',
    fontFamily: theme.fonts.light,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: theme.colors.textMuted,
  },
  book: {
    overflow: 'hidden',
    marginHorizontal: 3,
  },
  n: {
    fontSize: 14,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  all: {
    alignSelf: 'stretch',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  allScroll: {
    paddingHorizontal: 10,
  },
}));
