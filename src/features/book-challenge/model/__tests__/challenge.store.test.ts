import mockdate from 'mockdate';
import type * as Nanostores from 'nanostores';
import type { WritableAtom } from 'nanostores';

import { $lastReadDate, $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { t } from '@/services/i18n';

import { $challengeMessage, getChallengeMessage } from '../challenge.store';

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

describe('getChallengeMessage', () => {
  afterAll(() => mockdate.reset());
  beforeEach(() => jest.clearAllMocks());

  it('joins the applicable messages', () => {
    mockdate.set(JULY_FIRST);

    expect(getChallengeMessage(40, 70, JULY_FIRST)).toBe('home.challenge.advice\n\nhome.challenge.forecast');
    expect(tMock).toHaveBeenCalledTimes(2);
    expect(tMock).toHaveBeenCalledWith('home.challenge.advice', { date: '01.08' });
    expect(tMock).toHaveBeenCalledWith('home.challenge.forecast', {
      date: '05.07',
      rate: 4.6,
      count: 80,
      postProcess: 'rp',
    });
  });

  it('reports a completed challenge before any pace check', () => {
    mockdate.set('2020-12-29');

    expect(getChallengeMessage(70, 70, null)).toBe('home.challenge.youve-completed');
    expect(tMock).toHaveBeenCalledTimes(1);
    expect(tMock).toHaveBeenCalledWith('home.challenge.youve-completed');
  });

  it('reports an impossible pace', () => {
    mockdate.set('2020-12-29');

    expect(getChallengeMessage(60, 70, new Date('2020-12-29'))).toBe('home.challenge.cantdoit');
    expect(tMock).toHaveBeenCalledTimes(1);
    expect(tMock).toHaveBeenCalledWith('home.challenge.cantdoit');
  });

  it('still reports progress at exactly three days per book', () => {
    mockdate.set('2020-12-28');

    expect(getChallengeMessage(69, 70, new Date('2020-12-28'))).toBe('home.challenge.advice');
    expect(tMock).not.toHaveBeenCalledWith('home.challenge.cantdoit');
  });

  it('keeps only the progress advice at the start of the year', () => {
    mockdate.set('2022-01-03');

    expect(getChallengeMessage(0, 70, new Date('2021-12-15'))).toBe('home.challenge.advice');
    expect(tMock).toHaveBeenCalledWith('home.challenge.advice', { date: '05.01' });
  });
});

describe('$challengeMessage', () => {
  afterAll(() => mockdate.reset());

  beforeEach(() => {
    mockdate.set(JULY_FIRST);
    readCount.set(40);
    challengeCount.set(70);
    lastReadDate.set(JULY_FIRST);
  });

  it('recomputes when the read count reaches the challenge', () => {
    expect($challengeMessage.get()).toBe('home.challenge.advice\n\nhome.challenge.forecast');

    readCount.set(70);

    expect($challengeMessage.get()).toBe('home.challenge.youve-completed');
  });
});
