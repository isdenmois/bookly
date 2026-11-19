import React, { useState } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useStore } from '@nanostores/react';

import { Tile } from 'shared/ui';

import { t } from 'services/i18n';
import { Text } from 'components/text';

import { $challengeMessage, $negativeProgressDate, $progressDate, $readingForecast } from '../model';
import { showAlert } from '../lib';

export const ReadingPlan = () => {
  const forecast = useStore($readingForecast);
  const challengeMessage = useStore($challengeMessage);
  const progressDate = useStore($progressDate);
  const negativeProgressDate = useStore($negativeProgressDate);

  const [showDate, setShowDate] = useState(false);
  const toggleShowDate = () => setShowDate(!showDate);
  const showProgress = () => showAlert(challengeMessage);

  return (
    <Tile title={t('home.challenge.plan')} onPress={toggleShowDate} onLongPress={showProgress}>
      <View style={styles.content}>
        {showDate && (
          <Text variant='display' style={styles.date}>
            {progressDate || negativeProgressDate}
          </Text>
        )}

        {!showDate && <Text style={styles.forecast}>{forecast}</Text>}

        <Text variant='caption' style={styles.caption}>
          {showDate ? t('home.challenge.read-before') : t('home.challenge.ahead')}
        </Text>
      </View>
    </Tile>
  );
};

const styles = StyleSheet.create({
  content: {
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  date: {
    lineHeight: 24,
  },
  forecast: {
    fontSize: 52,
    lineHeight: 52,
  },
  caption: {
    marginTop: 8,
  },
});
