import { PuzzleSummary } from './puzzle-summary-model';
import puzzleSummaries from './puzzle-summaries.json';

export const PUZZLE_SUMMARIES: PuzzleSummary[] = puzzleSummaries;

export function getLatestPuzzleSummary(): PuzzleSummary {
  return PUZZLE_SUMMARIES[0];
}

export function findPuzzleSummary(date: string): PuzzleSummary | undefined {
  return PUZZLE_SUMMARIES.find((puzzleSummary) => puzzleSummary.date === date);
}
