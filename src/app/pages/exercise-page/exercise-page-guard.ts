import { CanMatchFn } from '@angular/router';
import { findPuzzle } from '../../puzzle/puzzle-utils';

/** `puzzle/:date/exercise/:series`: an unknown date or series falls through to the not-found route. */
export const canMatchExercise: CanMatchFn = (_route, segments) => {
  const date = segments[1].path;
  const series = segments[3].path;
  const puzzle = findPuzzle(date);
  if (puzzle === undefined) {
    return false;
  }
  // Compared as text: "01" is not a series.
  return puzzle.series.some((puzzleSeries) => String(puzzleSeries.number) === series);
};
