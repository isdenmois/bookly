import type { FC } from 'react';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '@/components/text';
import { MainRoutes } from '@/navigation/routes';
import { getNavigation, t } from '@/services';
import { Tile } from '@/shared/ui';

export const OpenStatisticsTile: FC = () => {
  const openStat = () => getNavigation().push(MainRoutes.Stat);

  return (
    <Tile title={t('home.statistics')} onPress={openStat}>
      <Text variant='caption' color='textSecondary' style={styles.text}>
        {t('home.empty.statistics')}
      </Text>
    </Tile>
  );
};

const styles = StyleSheet.create({
  text: {
    marginTop: 16,
    textAlign: 'center',
  },
});
