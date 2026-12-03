import { CanMatchFn } from '@angular/router';
import { findPuzzleSummary } from '../../puzzle/puzzle-summary/puzzle-summary-utils';

/** `puzzle/:date`: an unknown date falls through to the not-found route. */
export const canMatchPuzzle: CanMatchFn = (_route, segments) => {
  const date = segments[1].path;
  return findPuzzleSummary(date) !== undefined;
};
