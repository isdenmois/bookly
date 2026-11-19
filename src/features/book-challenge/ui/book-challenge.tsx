import React, { FC } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useStore } from '@nanostores/react';

import { Tile } from 'shared/ui';

import { t } from 'services/i18n';
import { getNavigation, settings } from 'services';
import { MainRoutes } from 'navigation/routes';

import { $challengeMessage } from '../model';
import { showAlert } from '../lib';

import { ReadingProgress } from './reading-progress';
import { ReadingPlan } from './reading-plan';
import { $challengeType, toggleChallenge } from 'entities/settings';

export const BookChallenge: FC = () => {
  const challengeMessage = useStore($challengeMessage);
  const challengeType = useStore($challengeType);

  const showProgress = () => {
    const challengeToggleEnabled =
      settings.challengeAudio > 0 || settings.challengePaper > 0 || settings.challengeWithoutTranslation > 0;

    if (challengeToggleEnabled) {
      toggleChallenge();
    } else {
      showAlert(challengeMessage);
    }
  };
  const openChallenge = () => getNavigation().push(MainRoutes.Challenge);

  return (
    <View style={styles.row}>
      <Tile title={t(`home.challenge.${challengeType}`)} onPress={showProgress} onLongPress={openChallenge}>
        <View style={styles.progress}>
          <ReadingProgress />
        </View>
      </Tile>

      <ReadingPlan />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  progress: {
    paddingTop: 16,
  },
});
