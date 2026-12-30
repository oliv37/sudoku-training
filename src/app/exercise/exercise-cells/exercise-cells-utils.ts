import { Cell } from '../../grid/grid-model';
import { Move } from '../exercise-model';

/** 0 when the cell is empty. */
export function getCellDigit(move: Move, [r, c]: Cell): number {
  return move.digits[r * 9 + c];
}

/** None for a filled cell. */
export function getCellCandidates(move: Move, [r, c]: Cell): number[] {
  return move.candidates[r * 9 + c];
}
