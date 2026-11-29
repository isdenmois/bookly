import { computed } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';
import { dayOfYear, daysAmount } from '@/utils/date';

import { dateFromDayOfYear, formatDate } from '../lib';
import { getSpeed, roundSpeed } from './speed';

export interface ReadingForecast {
  willRead: number;
  dueDate: number;
  speed: number;
}

export const $forecastMessage = computed(
  [$readBooksCountByChallenge, $challengeCount, $lastReadDate],
  getForecastMessage,
);

export function getReadingForecast(readCount: number, lastRead: Date): ReadingForecast {
  const today = dayOfYear();
  const total = daysAmount();
  const last = dayOfYear(lastRead);
  const dueDateFor = (willRead: number) => ((readCount + 1) * total) / willRead;
  const initialWillRead = Math.round((total / last) * readCount);
  const initialDueDate = dueDateFor(initialWillRead);

  if (!(today > initialDueDate)) {
    return {
      willRead: initialWillRead,
      dueDate: initialDueDate,
      speed: roundSpeed(getSpeed(last, readCount)),
    };
  }

  const willRead = findLastDueDateAfter(today, initialWillRead, dueDateFor);
  const dueDate = dueDateFor(willRead);

  return { willRead, dueDate, speed: roundSpeed(getSpeed(dueDate, readCount)) };
}

// The due date only grows as the projection shrinks, so the loop's result can be found by bisection.
function findLastDueDateAfter(today: number, maxWillRead: number, dueDateFor: (willRead: number) => number): number {
  let low = 0;
  let high = maxWillRead;

  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);

    if (dueDateFor(middle) >= today) {
      low = middle;
    } else {
      high = middle;
    }
  }

  return low;
}

export function getForecastMessage(
  readCount: number,
  totalBooks: number,
  lastRead: Date | null | undefined,
): string | null {
  if (readCount === 0 || !lastRead) {
    return null;
  }

  const { willRead, dueDate, speed } = getReadingForecast(readCount, lastRead);

  if (willRead === totalBooks) {
    return null;
  }

  return t('home.challenge.forecast', {
    date: formatDate(dateFromDayOfYear(dueDate)),
    rate: speed,
    count: willRead,
    postProcess: 'rp',
  });
}

export const $readingForecast = computed([$readBooksCountByChallenge, $challengeCount], getBooksReadForecast);

export function getBooksReadForecast(read: number, total: number): number {
  const yearProgress = dayOfYear() / daysAmount();
  const needToRead = Math.floor(yearProgress * total);

  return read - needToRead;
}
