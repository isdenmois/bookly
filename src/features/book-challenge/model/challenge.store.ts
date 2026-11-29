import _ from 'lodash';
import { computed } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';
import { dayOfYear, daysAmount } from '@/utils/date';

import { getForecastMessage } from './forecast.store';
import { getNegativeProgress } from './negative-progress.store';
import { getProgressDate, getProgressMessage } from './progress.store';
import { getSpeed } from './speed';
import { getZerocastMessage } from './zerocast.store';

const MIN_DAYS_PER_BOOK = 3;

export const $challengeMessage = computed(
  [$readBooksCountByChallenge, $challengeCount, $lastReadDate],
  getChallengeMessage,
);

export function getChallengeMessage(readCount: number, totalBooks: number, lastRead: Date | null | undefined): string {
  if (readCount >= totalBooks) {
    return t('home.challenge.youve-completed');
  }

  const speed = getSpeed(daysAmount() - dayOfYear(), totalBooks - readCount);

  if (speed < MIN_DAYS_PER_BOOK) {
    return t('home.challenge.cantdoit');
  }

  return [
    getNegativeProgress(readCount, totalBooks, lastRead),
    getProgressMessage(getProgressDate(readCount, totalBooks)),
    getZerocastMessage(readCount, totalBooks, lastRead),
    getForecastMessage(readCount, totalBooks, lastRead),
  ]
    .filter(_.identity)
    .join('\n\n');
}
