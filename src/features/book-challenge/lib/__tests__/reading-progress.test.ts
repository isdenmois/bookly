import { getReadingProgress } from '../reading-progress';

describe('getReadingProgress', () => {
  it('is empty at zero', () => {
    expect(getReadingProgress(0, 70)).toEqual({ filled: 0, overflow: 0 });
  });

  it('fills proportionally below the goal', () => {
    const { filled, overflow } = getReadingProgress(35, 70);

    expect(filled).toBeCloseTo(0.5);
    expect(overflow).toBe(0);
  });

  it('fills the ring exactly at the goal', () => {
    expect(getReadingProgress(70, 70)).toEqual({ filled: 1, overflow: 0 });
  });

  it('shows the overage past the goal', () => {
    const { filled, overflow } = getReadingProgress(80, 70);

    expect(filled).toBe(1);
    expect(overflow).toBeCloseTo(10 / 70);
  });

  it('caps the overflow at one full lap', () => {
    expect(getReadingProgress(140, 70)).toEqual({ filled: 1, overflow: 1 });
    expect(getReadingProgress(280, 70)).toEqual({ filled: 1, overflow: 1 });
  });
});
