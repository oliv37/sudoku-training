import { Puzzle } from './puzzle-model';
import puzzleList from './puzzle-list.json';

export const PUZZLES: Puzzle[] = puzzleList;

export function getLatestPuzzle(): Puzzle {
  return PUZZLES[0];
}

export function getFirstSeries(puzzle: Puzzle): number {
  return puzzle.series[0];
}

export function findPuzzle(date: string): Puzzle | undefined {
  return PUZZLES.find((puzzle) => puzzle.date === date);
}
