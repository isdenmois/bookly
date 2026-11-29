import mockdate from 'mockdate';
import type * as Nanostores from 'nanostores';
import type { WritableAtom } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';

import { $zerocastMessage, getZerocastDates, getZerocastMessage, getZerocastSpeed } from '../zerocast.store';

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
const JULY_FIRST = new Date('2020-07-01');

beforeAll(() => jest.useFakeTimers({ doNotFake: ['Date'] }));
afterEach(() => jest.runOnlyPendingTimers());
afterAll(() => jest.useRealTimers());

describe('getZerocastSpeed', () => {
  afterAll(() => mockdate.reset());

  it('returns null when the required pace is too slow to matter', () => {
    mockdate.set('2020-11-01');

    expect(getZerocastSpeed(40, 70, 306)).toBeNull();
  });

  it('returns null when the reader is on schedule', () => {
    mockdate.set('2020-08-01');

    expect(getZerocastSpeed(40, 70, 214)).toBeNull();
  });

  it('applies the fallback pace at the minimum speed boundary', () => {
    mockdate.set('2020-07-02');

    expect(getZerocastSpeed(18, 70, 184)).toBe(3);
  });

  it('halves very fast required paces', () => {
    mockdate.set(JULY_FIRST);

    expect(getZerocastSpeed(14, 30, 183)).toBeCloseTo(5.719, 3);
  });

  it('subtracts two days from fast required paces', () => {
    mockdate.set(JULY_FIRST);

    expect(getZerocastSpeed(24, 50, 183)).toBeCloseTo(5.038, 3);
  });

  it('subtracts one day from moderate required paces', () => {
    mockdate.set(JULY_FIRST);

    expect(getZerocastSpeed(30, 70, 183)).toBe(3.575);
  });

  it('falls back to three days for slow required paces', () => {
    mockdate.set('2020-10-27');

    expect(getZerocastSpeed(53, 70, 301)).toBe(3);
  });
});

describe('getZerocastDates', () => {
  afterAll(() => mockdate.reset());

  it('shifts the zero date forward with the due date', () => {
    mockdate.set(JULY_FIRST);

    const { due, zero } = getZerocastDates(3, 1, 0, 70);

    expect(due).toBe(184);
    expect(zero).toBeCloseTo(183.346, 3);
  });

  it('jumps to the step that passes today', () => {
    mockdate.set('2020-10-26');

    const { due, zero } = getZerocastDates(3, 1, 0, 70);

    expect(due).toBe(301);
    expect(zero).toBeCloseTo(300.346, 3);
  });

  it('falls back to day steps when the last step straddles today', () => {
    mockdate.set('2020-03-25');

    const { due, zero } = getZerocastDates(35 / 6, 15, 0, 30);

    expect(due).toBe(85);
    expect(zero).toBeCloseTo(93.91, 3);
  });
});

describe('getZerocastMessage', () => {
  afterAll(() => mockdate.reset());
  beforeEach(() => jest.clearAllMocks());

  it('returns null when zerocast is not reachable', () => {
    mockdate.set('2020-11-01');

    expect(getZerocastMessage(40, 70, null)).toBeNull();
    expect(tMock).not.toHaveBeenCalled();
  });

  it('reports the due and zero dates with the adjusted pace', () => {
    mockdate.set(JULY_FIRST);

    expect(getZerocastMessage(30, 70, JULY_FIRST)).toBe('home.challenge.zerocast');
    expect(tMock).toHaveBeenCalledWith('home.challenge.zerocast', {
      date: '04.07',
      rate: 3.6,
      zero: '27.08',
      postProcess: 'rp',
    });
  });

  it('reports the three-day fallback pace', () => {
    mockdate.set('2020-10-27');

    expect(getZerocastMessage(53, 70, new Date('2020-10-27'))).toBe('home.challenge.zerocast');
    expect(tMock).toHaveBeenCalledWith('home.challenge.zerocast', {
      date: '30.10',
      rate: 3,
      zero: '29.11',
      postProcess: 'rp',
    });
  });
});

describe('zerocast store', () => {
  afterAll(() => mockdate.reset());

  beforeEach(() => {
    mockdate.set(JULY_FIRST);
    readCount.set(30);
    challengeCount.set(70);
    lastReadDate.set(JULY_FIRST);
  });

  it('recomputes when the last read date changes', () => {
    expect($zerocastMessage.get()).toBe('home.challenge.zerocast');

    lastReadDate.set(new Date('2020-11-01'));

    expect($zerocastMessage.get()).toBeNull();
  });
});
