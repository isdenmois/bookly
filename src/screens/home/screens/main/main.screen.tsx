import { useStore } from '@nanostores/react';
import { Box } from 'components/theme';
import { $readBooksCountByChallenge } from 'entities/book';
import { BookChallenge } from 'features/book-challenge';
import { CurrentBook } from 'features/current-books';
import { ReadBooksTile } from 'features/read-books';
import { YearStatisticsTile } from 'features/statistics';
import type { FC } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { OpenStatisticsTile } from './open-statistics-tile';

export const MainScreen: FC = () => {
  const readBooksCountByChallenge = useStore($readBooksCountByChallenge);

  return (
    <ScrollView testID='homeScreen'>
      <Box backgroundColor='grey70' pb={3}>
        <CurrentBook />
      </Box>

      <Box backgroundColor='homeBlock' pt={1} pb={2} style={s.homeBlock}>
        <BookChallenge />

        {readBooksCountByChallenge > 0 && <YearStatisticsTile />}
        {readBooksCountByChallenge > 0 && <ReadBooksTile />}
        {readBooksCountByChallenge === 0 && <OpenStatisticsTile />}
      </Box>
    </ScrollView>
  );
};

const s = StyleSheet.create({
  homeBlock: {
    marginTop: -24,
    paddingHorizontal: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
});
