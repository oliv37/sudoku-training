import { ResolveFn } from '@angular/router';
import { Puzzle } from '../../puzzle/puzzle-model';
import { findPuzzle } from '../../puzzle/puzzle-utils';

/** "Month D, YYYY · Series S · Sudoku Training", without the series for a puzzle with only one. */
export const resolveExercisePageTitle: ResolveFn<string> = (route) => {
  const date: string = route.params['date'];
  const seriesNumber: string = route.params['seriesNumber'];
  // The route guard checked that the puzzle exists.
  const puzzle = findPuzzle(date);
  if (puzzle === undefined) {
    return `${date} · Sudoku Training`;
  }
  if (hasSeveralSeries(puzzle)) {
    return `${puzzle.title} · Series ${seriesNumber} · Sudoku Training`;
  }
  return `${puzzle.title} · Sudoku Training`;
};

function hasSeveralSeries(puzzle: Puzzle): boolean {
  return puzzle.series.length > 1;
}
