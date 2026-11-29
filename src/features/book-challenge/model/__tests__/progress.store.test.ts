import mockdate from 'mockdate';
import type * as Nanostores from 'nanostores';
import type { WritableAtom } from 'nanostores';

import { $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';

import { $progressDate, $progressMessage, getProgressDate, getProgressMessage } from '../progress.store';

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

beforeAll(() => jest.useFakeTimers({ doNotFake: ['Date'] }));
afterEach(() => jest.runOnlyPendingTimers());
afterAll(() => jest.useRealTimers());

describe('getProgressDate', () => {
  afterAll(() => mockdate.reset());

  it('returns null while the reader is behind schedule', () => {
    mockdate.set('2020-05-01');

    expect(getProgressDate(22, 70)).toBeNull();
  });

  it('returns the due date once the reader is on schedule', () => {
    mockdate.set('2020-05-01');

    expect(getProgressDate(23, 70)).toBe('04.05');
    expect(getProgressDate(30, 70)).toBe('10.06');
  });

  it('accounts for leap years', () => {
    mockdate.set('2019-05-01');

    expect(getProgressDate(23, 70)).toBe('05.05');
  });
});

describe('getProgressMessage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('wraps the due date in the advice message', () => {
    expect(getProgressMessage('04.05')).toBe('home.challenge.advice');
    expect(tMock).toHaveBeenCalledWith('home.challenge.advice', { date: '04.05' });
  });

  it('returns null when there is no due date', () => {
    expect(getProgressMessage(null)).toBeNull();
    expect(tMock).not.toHaveBeenCalled();
  });
});

describe('progress stores', () => {
  afterAll(() => mockdate.reset());

  beforeEach(() => {
    mockdate.set('2020-05-01');
    readCount.set(23);
    challengeCount.set(70);
  });

  it('recompute from the challenge count', () => {
    expect($progressDate.get()).toBe('04.05');

    readCount.set(22);

    expect($progressDate.get()).toBeNull();
  });

  it('derive the message from the date', () => {
    expect($progressMessage.get()).toBe('home.challenge.advice');
    expect(tMock).toHaveBeenCalledWith('home.challenge.advice', { date: '04.05' });
  });
});
