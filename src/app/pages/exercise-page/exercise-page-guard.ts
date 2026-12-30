import { CanMatchFn } from '@angular/router';
import { findPuzzle } from '../../puzzle/puzzle-utils';

/** `puzzle/:date/exercise/:seriesNumber/:moveNumber`: an unknown one falls through to the not-found route. */
export const canMatchExercise: CanMatchFn = (_route, segments) => {
  const date = segments[1].path;
  const seriesNumber = segments[3].path;
  const moveNumber = segments[4].path;
  const puzzle = findPuzzle(date);
  if (puzzle === undefined) {
    return false;
  }
  // Compared as text: "01" is neither a series nor a move.
  const series = puzzle.series.find(({ number }) => String(number) === seriesNumber);
  if (series === undefined) {
    return false;
  }
  return getMoveNumbers(series.moveCount).includes(moveNumber);
};

function getMoveNumbers(moveCount: number): string[] {
  const moveNumbers: string[] = [];
  for (let moveNumber = 1; moveNumber <= moveCount; moveNumber++) {
    moveNumbers.push(String(moveNumber));
  }
  return moveNumbers;
}
