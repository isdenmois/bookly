import mockdate from 'mockdate';
import type * as Nanostores from 'nanostores';
import type { WritableAtom } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';

import {
  $forecastMessage,
  $readingForecast,
  getBooksReadForecast,
  getForecastMessage,
  getReadingForecast,
} from '../forecast.store';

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

describe('getReadingForecast', () => {
  afterAll(() => mockdate.reset());

  it('projects the yearly pace from the last read', () => {
    mockdate.set(JULY_FIRST);

    const forecast = getReadingForecast(40, JULY_FIRST);

    expect(forecast.willRead).toBe(80);
    expect(forecast.dueDate).toBeCloseTo(187.575, 3);
    expect(forecast.speed).toBe(4.6);
  });

  it('walks the projection back until the due date is in the future', () => {
    mockdate.set('2020-08-05');

    const forecast = getReadingForecast(43, new Date('2020-07-31'));

    expect(forecast.willRead).toBe(73);
    expect(forecast.dueDate).toBeCloseTo(220.603, 3);
    expect(forecast.speed).toBe(5.1);
  });

  it('finds the last admissible read count in one pass', () => {
    mockdate.set('2020-12-31');

    const forecast = getReadingForecast(1, new Date('2020-01-01'));

    expect(forecast.willRead).toBe(2);
    expect(forecast.dueDate).toBe(366);
    expect(forecast.speed).toBe(366);
  });
});

describe('getForecastMessage', () => {
  afterAll(() => mockdate.reset());
  beforeEach(() => jest.clearAllMocks());

  it('returns null before the first book', () => {
    mockdate.set(JULY_FIRST);

    expect(getForecastMessage(0, 70, JULY_FIRST)).toBeNull();
    expect(tMock).not.toHaveBeenCalled();
  });

  it('returns null without a last read date', () => {
    mockdate.set(JULY_FIRST);

    expect(getForecastMessage(40, 70, null)).toBeNull();
  });

  it('returns null when the projection already meets the challenge', () => {
    mockdate.set(JULY_FIRST);

    expect(getForecastMessage(40, 80, JULY_FIRST)).toBeNull();
  });

  it('reports the projected pace', () => {
    mockdate.set(JULY_FIRST);

    expect(getForecastMessage(40, 70, JULY_FIRST)).toBe('home.challenge.forecast');
    expect(tMock).toHaveBeenCalledWith('home.challenge.forecast', {
      date: '05.07',
      rate: 4.6,
      count: 80,
      postProcess: 'rp',
    });
  });

  it('reports the walked-back projection', () => {
    mockdate.set('2020-08-05');

    expect(getForecastMessage(43, 70, new Date('2020-07-31'))).toBe('home.challenge.forecast');
    expect(tMock).toHaveBeenCalledWith('home.challenge.forecast', {
      date: '07.08',
      rate: 5.1,
      count: 73,
      postProcess: 'rp',
    });
  });

  it('reports a year-long walk-back', () => {
    mockdate.set('2020-12-31');

    expect(getForecastMessage(1, 70, new Date('2020-01-01'))).toBe('home.challenge.forecast');
    expect(tMock).toHaveBeenCalledWith('home.challenge.forecast', {
      date: '31.12',
      rate: 366,
      count: 2,
      postProcess: 'rp',
    });
  });
});

describe('getBooksReadForecast', () => {
  afterAll(() => mockdate.reset());

  const cases: Array<[string, number, number]> = [
    ['2020-07-01', 40, 5],
    ['2020-07-01', 20, -15],
    ['2020-07-01', 35, 0],
    ['2019-07-01', 35, 1],
  ];

  it.each(cases)('on %s with %i books read', (date, read, expected) => {
    mockdate.set(date);

    expect(getBooksReadForecast(read, 70)).toBe(expected);
  });
});

describe('forecast stores', () => {
  afterAll(() => mockdate.reset());

  beforeEach(() => {
    mockdate.set(JULY_FIRST);
    readCount.set(40);
    challengeCount.set(70);
    lastReadDate.set(JULY_FIRST);
  });

  it('recompute the message from the challenge inputs', () => {
    expect($forecastMessage.get()).toBe('home.challenge.forecast');
  });

  it('recompute the reading forecast from the challenge inputs', () => {
    expect($readingForecast.get()).toBe(5);
  });
});
