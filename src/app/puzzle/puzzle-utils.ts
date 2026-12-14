import { getExerciseFileUrl } from '../exercise/exercise-file/exercise-file-utils';
import { Puzzle } from './puzzle-model';
import puzzleList from './puzzle-list.json';

export const PUZZLES: Puzzle[] = puzzleList;

export function getLatestPuzzle(): Puzzle {
  return PUZZLES[0];
}

export function getLatestPuzzles(count: number): Puzzle[] {
  return PUZZLES.slice(0, count);
}

export function getPuzzleFileUrls(puzzle: Puzzle): string[] {
  return puzzle.series.map((series) => getExerciseFileUrl(puzzle, series.number));
}

export function getFirstSeriesNumber(puzzle: Puzzle): number {
  return puzzle.series[0].number;
}

export function findPuzzle(date: string): Puzzle | undefined {
  return PUZZLES.find((puzzle) => puzzle.date === date);
}

/** "/puzzle/YYYY-MM-DD/exercise/S/Q". */
export function getQuestionPath(
  date: string,
  seriesNumber: number,
  questionNumber: number,
): string {
  return `/puzzle/${date}/exercise/${seriesNumber}/${questionNumber}`;
}
