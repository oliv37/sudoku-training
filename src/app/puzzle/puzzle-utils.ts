import { PuzzleSummary } from './puzzle-model';
import puzzleList from './puzzle-list.json';

export const PUZZLE_SUMMARIES: PuzzleSummary[] = puzzleList;

export function getLatestPuzzleSummary(): PuzzleSummary {
  return PUZZLE_SUMMARIES[0];
}

export function findPuzzleSummary(date: string): PuzzleSummary | undefined {
  return PUZZLE_SUMMARIES.find((puzzleSummary) => puzzleSummary.date === date);
}
