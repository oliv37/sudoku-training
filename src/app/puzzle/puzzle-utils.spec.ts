import {
  PUZZLES,
  findPuzzle,
  getFirstSeriesNumber,
  getLatestPuzzle,
  getLatestPuzzles,
  getPuzzleFileUrls,
  getQuestionPath,
  getSeriesPaths,
} from './puzzle-utils';

describe('puzzle list', () => {
  it('is sorted newest first', () => {
    const dates = PUZZLES.map((puzzle) => puzzle.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(getLatestPuzzle()).toBe(PUZZLES[0]);
  });

  it('lists the file of every series of a puzzle', () => {
    const puzzle = {
      date: '2026-12-12',
      title: '',
      version: 'v1_1',
      series: [
        { number: 1, questionCount: 3 },
        { number: 2, questionCount: 5 },
      ],
      initDigits: '',
    };

    expect(getPuzzleFileUrls(puzzle)).toEqual([
      '/data/puzzle/2026-12-12/v1_1/exercises-2026-12-12-1.json',
      '/data/puzzle/2026-12-12/v1_1/exercises-2026-12-12-2.json',
    ]);
  });

  it('gives the latest puzzles, newest first, at most the count asked', () => {
    expect(getLatestPuzzles(2)).toEqual(PUZZLES.slice(0, 2));
    expect(getLatestPuzzles(PUZZLES.length + 5)).toEqual(PUZZLES);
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

  it('builds the URL of the first question of every series of a puzzle', () => {
    const puzzle = {
      date: '2026-12-12',
      title: '',
      version: 'v1_0',
      series: [
        { number: 1, questionCount: 3 },
        { number: 2, questionCount: 5 },
      ],
      initDigits: '',
    };

    expect(getSeriesPaths(puzzle)).toEqual([
      '/puzzle/2026-12-12/exercise/1/1',
      '/puzzle/2026-12-12/exercise/2/1',
    ]);
  });

  it('finds a puzzle by its date, or nothing', () => {
    expect(findPuzzle(PUZZLES[0].date)).toBe(PUZZLES[0]);
    expect(findPuzzle('1999-01-01')).toBeUndefined();
  });
});
