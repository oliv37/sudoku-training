import { CanMatchFn } from '@angular/router';
import { findPuzzle } from '../../puzzle/puzzle-utils';

/** `puzzle/:date`: an unknown date falls through to the not-found route. */
export const canMatchPuzzle: CanMatchFn = (_route, segments) => {
  const date = segments[1].path;
  return findPuzzle(date) !== undefined;
};
