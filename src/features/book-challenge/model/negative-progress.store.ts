import { computed } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';
import { dayOfYear, daysAmount, getCurrentYear, getStartOfYear } from '@/utils/date';

import { dateFromDayOfYear, formatDate } from '../lib';
import { getSpeed, roundSpeed } from './speed';

export interface NegativeProgressSchedule {
  day: number;
  speed: number;
}

export const $negativeProgressDate = computed(
  [$readBooksCountByChallenge, $challengeCount, $lastReadDate],
  getNegativeProgressDate,
);
export const $negativeProgressMessage = computed(
  [$readBooksCountByChallenge, $challengeCount, $lastReadDate],
  getNegativeProgress,
);

export function getNegativeProgressSchedule(
  readCount: number,
  totalBooks: number,
  lastRead: Date,
): NegativeProgressSchedule | null {
  const today = dayOfYear();
  const amount = daysAmount();
  const needToRead = Math.floor((today / amount) * totalBooks);

  if (readCount >= needToRead) {
    return null;
  }

  const toRead = totalBooks - readCount;
  let speed = getSpeed(amount - today, toRead);
  let day = dayOfYear(lastRead) + speed;

  if (today > day) {
    day += speed;
    speed = getSpeed(amount - day, toRead);

    // Once the pace clamps to a day per book, the remaining days can be added at once.
    while (today > day) {
      if (speed === 1) {
        day += Math.ceil(today - day);
        break;
      }

      day += speed;
      speed = getSpeed(amount - day, toRead);
    }
  }

  return { day, speed };
}

export function getNegativeProgressDate(
  readCount: number,
  totalBooks: number,
  lastRead: Date | null | undefined,
): string | null {
  if (readCount === 0 || !lastRead) {
    return null;
  }

  const schedule = getNegativeProgressSchedule(readCount, totalBooks, lastRead);

  return schedule ? formatDate(dateFromDayOfYear(schedule.day)) : null;
}

export function getNegativeProgress(
  readCount: number,
  totalBooks: number,
  lastRead: Date | null | undefined,
): string | null {
  if (!lastRead) {
    return null;
  }

  const start = lastRead.getFullYear() !== getCurrentYear() ? getStartOfYear() : lastRead;
  const schedule = getNegativeProgressSchedule(readCount, totalBooks, start);

  if (!schedule) {
    return null;
  }

  return t('home.challenge.progress-rate', {
    date: formatDate(dateFromDayOfYear(schedule.day)),
    rate: roundSpeed(schedule.speed),
    postProcess: 'rp',
  });
}
