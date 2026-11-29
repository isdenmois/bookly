import type { FC } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { $readBooksCountByChallenge } from '@/entities/book';
import { BookChallenge } from '@/features/book-challenge';
import { CurrentBook } from '@/features/current-books';
import { ReadBooksTile } from '@/features/read-books';
import { YearStatisticsTile } from '@/features/statistics';

import { OpenStatisticsTile } from './open-statistics-tile';

export const MainScreen: FC = () => {
  const readBooksCountByChallenge = useStore($readBooksCountByChallenge);
  const insets = useSafeAreaInsets();

  return (
    <ScrollView testID='homeScreen' style={styles.screen} contentContainerStyle={{ paddingTop: insets.top }}>
      <View style={styles.currentBook}>
        <CurrentBook />
      </View>

      <View style={styles.homeBlock}>
        <BookChallenge />

        {readBooksCountByChallenge > 0 && <YearStatisticsTile />}
        {readBooksCountByChallenge > 0 && <ReadBooksTile />}
        {readBooksCountByChallenge === 0 && <OpenStatisticsTile />}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create(theme => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.surfaceHeader,
  },
  currentBook: {
    backgroundColor: theme.colors.surfaceHeader,
    paddingBottom: 24,
  },
  homeBlock: {
    backgroundColor: theme.colors.surfaceSection,
    paddingTop: 8,
    paddingBottom: 16,
    marginTop: -24,
    paddingHorizontal: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
}));
