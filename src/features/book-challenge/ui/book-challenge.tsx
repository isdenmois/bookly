import type { FC } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { $challengeType, toggleChallenge } from '@/entities/settings';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation, settings } from '@/services';
import { t } from '@/services/i18n';
import { Tile } from '@/shared/ui';

import { showAlert } from '../lib';
import { $challengeMessage } from '../model';
import { ReadingPlan } from './reading-plan';
import { ReadingProgress } from './reading-progress';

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
