import { PUZZLES, findPuzzle, getLatestPuzzle } from './puzzle-utils';

describe('puzzle list', () => {
  it('is sorted newest first', () => {
    const dates = PUZZLES.map((puzzle) => puzzle.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(getLatestPuzzle()).toBe(PUZZLES[0]);
  });

  it('finds a puzzle by its date, or nothing', () => {
    expect(findPuzzle(PUZZLES[0].date)).toBe(PUZZLES[0]);
    expect(findPuzzle('1999-01-01')).toBeUndefined();
  });
});
