import { computed } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';
import { dayOfYear, daysAmount } from '@/utils/date';

import { dateFromDayOfYear, formatDate } from '../lib';
import { getSpeed, roundSpeed } from './speed';

const MIN_ZEROCAST_SPEED = 3.5;
const FAST_SPEED = 10;
const MEDIUM_SPEED = 6;
const LOW_SPEED = 4.1;
const DEFAULT_SPEED = 3;
const STEP_BOUNDARY = 1e-6;

export const $zerocastMessage = computed(
  [$readBooksCountByChallenge, $challengeCount, $lastReadDate],
  getZerocastMessage,
);

export function getZerocastSpeed(readCount: number, totalBooks: number, last: number): number | null {
  const total = daysAmount();
  const forecast = (last / total) * totalBooks;
  const speed = getSpeed(total - last, totalBooks - readCount);

  if (speed < MIN_ZEROCAST_SPEED || readCount >= Math.floor(forecast)) {
    return null;
  }

  if (speed > FAST_SPEED) return speed / 2;
  if (speed > MEDIUM_SPEED) return speed - 2;
  if (speed > LOW_SPEED) return speed - 1;

  return DEFAULT_SPEED;
}

export function getZerocastDates(speed: number, last: number, readCount: number, totalBooks: number) {
  const total = daysAmount();
  const today = dayOfYear();
  const top = speed * (total * readCount - last * totalBooks);
  const bottom = speed * totalBooks - total;
  const add = top / bottom;
  const zeroStart = add + last + 1;
  const dueStart = last + speed;

  if (!(today > dueStart)) {
    return { due: dueStart, zero: zeroStart };
  }

  const steps = Math.ceil((today - dueStart) / speed);
  const jump = steps * speed;

  // Multiplication and repeated addition can disagree on which side of `today` the last step lands.
  if (isNear(today, dueStart + jump) || isNear(today, dueStart + (steps - 1) * speed)) {
    return getZerocastDatesStepByStep(speed, dueStart, zeroStart);
  }

  return { due: dueStart + jump, zero: zeroStart + jump };
}

function getZerocastDatesStepByStep(speed: number, due: number, zero: number) {
  const today = dayOfYear();

  while (today > due) {
    due += speed;
    zero += speed;
  }

  return { due, zero };
}

const isNear = (one: number, other: number) => Math.abs(one - other) < STEP_BOUNDARY;

export function getZerocastMessage(
  readCount: number,
  totalBooks: number,
  lastRead: Date | null | undefined,
): string | null {
  const last = dayOfYear(lastRead ?? undefined);
  const speed = getZerocastSpeed(readCount, totalBooks, last);

  if (speed === null) {
    return null;
  }

  const { due, zero } = getZerocastDates(speed, last, readCount, totalBooks);

  return t('home.challenge.zerocast', {
    date: formatDate(dateFromDayOfYear(due)),
    rate: roundSpeed(speed),
    zero: formatDate(dateFromDayOfYear(zero)),
    postProcess: 'rp',
  });
}
