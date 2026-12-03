import {
  PUZZLE_SUMMARIES,
  findPuzzleSummary,
  getLatestPuzzleSummary,
} from './puzzle-summary-utils';

describe('puzzle summary', () => {
  it('is sorted newest first', () => {
    const dates = PUZZLE_SUMMARIES.map((puzzleSummary) => puzzleSummary.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(getLatestPuzzleSummary()).toBe(PUZZLE_SUMMARIES[0]);
  });

  it('finds a puzzle by its date, or nothing', () => {
    expect(findPuzzleSummary(PUZZLE_SUMMARIES[0].date)).toBe(PUZZLE_SUMMARIES[0]);
    expect(findPuzzleSummary('1999-01-01')).toBeUndefined();
  });
});
