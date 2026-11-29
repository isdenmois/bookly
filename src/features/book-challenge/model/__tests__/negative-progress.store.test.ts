import mockdate from 'mockdate';
import type * as Nanostores from 'nanostores';
import type { WritableAtom } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';

import {
  $negativeProgressDate,
  $negativeProgressMessage,
  getNegativeProgress,
  getNegativeProgressDate,
  getNegativeProgressSchedule,
} from '../negative-progress.store';

jest.mock('@/services/i18n', () => ({ t: jest.fn((key: string) => key) }));
jest.mock('@/entities/book', () => {
  const { atom } = jest.requireActual<typeof Nanostores>('nanostores');

  return {
    $lastReadDate: atom(null),
    $readBooksCountByChallenge: atom(0),
  };
});
jest.mock('@/entities/settings', () => {
  const { atom } = jest.requireActual<typeof Nanostores>('nanostores');

  return { $challengeCount: atom(70) };
});

const tMock = jest.mocked(t);
const readCount = $readBooksCountByChallenge as WritableAtom<number>;
const challengeCount = $challengeCount as WritableAtom<number>;
const lastReadDate = $lastReadDate as WritableAtom<Date | null | undefined>;
const AUGUST_FIRST = new Date('2020-08-01');

beforeAll(() => jest.useFakeTimers({ doNotFake: ['Date'] }));
afterEach(() => jest.runOnlyPendingTimers());
afterAll(() => jest.useRealTimers());

describe('getNegativeProgressSchedule', () => {
  afterAll(() => mockdate.reset());

  it('projects the next read at the required pace', () => {
    mockdate.set(AUGUST_FIRST);

    const schedule = getNegativeProgressSchedule(30, 70, AUGUST_FIRST);

    expect(schedule?.day).toBeCloseTo(217.8, 5);
    expect(schedule?.speed).toBe(3.8);
  });

  it('returns null once the reader is on schedule', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgressSchedule(40, 70, AUGUST_FIRST)).toBeNull();
  });

  it('walks forward from the start of a new year', () => {
    mockdate.set('2020-01-20');

    const schedule = getNegativeProgressSchedule(0, 70, new Date('2020-01-01'));

    expect(schedule?.day).toBeCloseTo(20.959, 3);
    expect(schedule?.speed).toBeCloseTo(4.929, 3);
  });

  it('adds the final day-per-book stretch in one step', () => {
    mockdate.set('2020-12-31');

    const schedule = getNegativeProgressSchedule(0, 100, new Date('2020-01-01'));

    expect(schedule?.day).toBeCloseTo(366.723, 3);
    expect(schedule?.speed).toBe(1);
  });
});

describe('getNegativeProgressDate', () => {
  afterAll(() => mockdate.reset());

  it('formats the projected date', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgressDate(30, 70, AUGUST_FIRST)).toBe('04.08');
  });

  it('returns null once the reader is on schedule', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgressDate(40, 70, AUGUST_FIRST)).toBeNull();
  });

  it('returns null before the first book', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgressDate(0, 70, AUGUST_FIRST)).toBeNull();
  });

  it('returns null without a last read date', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgressDate(30, 70, null)).toBeNull();
  });
});

describe('getNegativeProgress', () => {
  afterAll(() => mockdate.reset());
  beforeEach(() => jest.clearAllMocks());

  it('reports the date and the required pace', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgress(30, 70, AUGUST_FIRST)).toBe('home.challenge.progress-rate');
    expect(tMock).toHaveBeenCalledWith('home.challenge.progress-rate', {
      date: '04.08',
      rate: 3.8,
      postProcess: 'rp',
    });
  });

  it('returns null once the reader is on schedule', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgress(40, 70, AUGUST_FIRST)).toBeNull();
    expect(tMock).not.toHaveBeenCalled();
  });

  it('returns null without a last read date', () => {
    mockdate.set(AUGUST_FIRST);

    expect(getNegativeProgress(30, 70, null)).toBeNull();
  });

  it('restarts from the beginning of the year for last year reads', () => {
    mockdate.set('2020-01-20');

    expect(getNegativeProgress(0, 70, new Date('2019-12-15'))).toBe('home.challenge.progress-rate');
    expect(tMock).toHaveBeenCalledWith('home.challenge.progress-rate', {
      date: '20.01',
      rate: 4.9,
      postProcess: 'rp',
    });
  });

  it('reports a year-long projection', () => {
    mockdate.set('2020-12-31');

    expect(getNegativeProgress(0, 100, new Date('2020-01-01'))).toBe('home.challenge.progress-rate');
    expect(tMock).toHaveBeenCalledWith('home.challenge.progress-rate', {
      date: '31.12',
      rate: 1,
      postProcess: 'rp',
    });
  });
});

describe('negative progress stores', () => {
  afterAll(() => mockdate.reset());

  beforeEach(() => {
    mockdate.set(AUGUST_FIRST);
    readCount.set(30);
    challengeCount.set(70);
    lastReadDate.set(AUGUST_FIRST);
  });

  it('recompute the date from the challenge inputs', () => {
    expect($negativeProgressDate.get()).toBe('04.08');
  });

  it('recompute the message from the challenge inputs', () => {
    expect($negativeProgressMessage.get()).toBe('home.challenge.progress-rate');
  });
});
