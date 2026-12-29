import { ResolveFn } from '@angular/router';
import { findPuzzle } from '../../puzzle/puzzle-utils';

/** "Month D, YYYY · Sudoku Training". */
export const resolveExercisePageTitle: ResolveFn<string> = (route) => {
  const date: string = route.params['date'];
  // The route guard checked that the puzzle exists.
  const puzzleTitle = findPuzzle(date)?.title ?? date;
  return `${puzzleTitle} · Sudoku Training`;
};
