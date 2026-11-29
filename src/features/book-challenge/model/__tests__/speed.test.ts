import { getSpeed, roundSpeed } from '../speed';

describe('getSpeed', () => {
  const cases: Array<[number, number, number]> = [
    [300, 60, 5],
    [10, 40, 1],
    [60, 60, 1],
    [0, 5, 1],
  ];

  it.each(cases)('spreads %i days over %i books as %i days per book', (days, books, expected) => {
    expect(getSpeed(days, books)).toBe(expected);
  });
});

describe('roundSpeed', () => {
  const cases: Array<[number, number]> = [
    [4.56, 4.6],
    [4.44, 4.4],
    [3, 3],
    [0.04, 0],
  ];

  it.each(cases)('rounds %p to one decimal', (speed, expected) => {
    expect(roundSpeed(speed)).toBe(expected);
  });
});
