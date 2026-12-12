import { Cell } from '../../grid/grid-model';
import { Question } from '../exercise-model';

/** 0 when the cell is empty. */
export function getCellDigit(question: Question, [r, c]: Cell): number {
  return question.digits[r * 9 + c];
}

/** None for a filled cell. */
export function getCellCandidates(question: Question, [r, c]: Cell): number[] {
  return question.candidates[r * 9 + c];
}
