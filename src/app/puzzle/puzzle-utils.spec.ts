import {
  PUZZLES,
  findPuzzle,
  getFirstSeriesNumber,
  getLatestPuzzle,
  getQuestionPath,
} from './puzzle-utils';

describe('puzzle list', () => {
  it('is sorted newest first', () => {
    const dates = PUZZLES.map((puzzle) => puzzle.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(getLatestPuzzle()).toBe(PUZZLES[0]);
  });

  it('gives each puzzle its series in order, the first one first', () => {
    for (const puzzle of PUZZLES) {
      const numbers = puzzle.series.map((series) => series.number);
      expect(numbers).toEqual([...numbers].sort((first, second) => first - second));
      expect(getFirstSeriesNumber(puzzle)).toBe(numbers[0]);
    }
  });

  it('builds the URL of a question of a series', () => {
    expect(getQuestionPath('2026-12-12', 2, 4)).toBe('/puzzle/2026-12-12/exercise/2/4');
  });

  it('finds a puzzle by its date, or nothing', () => {
    expect(findPuzzle(PUZZLES[0].date)).toBe(PUZZLES[0]);
    expect(findPuzzle('1999-01-01')).toBeUndefined();
  });
});
