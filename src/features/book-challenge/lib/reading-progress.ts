export interface ReadingProgress {
  /** Share of one lap drawn by the primary arc, 0..1. */
  filled: number;
  /** Share of an extra lap drawn in the accent tone, 0..1. */
  overflow: number;
}

/**
 * Reads can pass the challenge goal, so the ring gets two arcs: a primary one
 * that stops at a full lap and an accent one that starts over from the top.
 */
export function getReadingProgress(readCount: number, challengeCount: number): ReadingProgress {
  const ratio = readCount / challengeCount;

  return {
    filled: Math.min(Math.max(ratio, 0), 1),
    overflow: Math.min(Math.max(ratio - 1, 0), 1),
  };
}
