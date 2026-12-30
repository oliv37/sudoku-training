import { getCellCandidates, getCellDigit } from './exercise-cells-utils';
import { moveWith } from '../exercise-testing/exercise-fixtures';

describe('exercise cells', () => {
  describe('getCellDigit', () => {
    // Values are stored row by row: R2C6 is at index 1 × 9 + 5 = 14.
    const move = moveWith({ digits: { '1,5': 6, '8,8': 9 } });

    it('reads the digit placed in a cell, row by row', () => {
      expect(move.digits[14]).toBe(6);
      expect(getCellDigit(move, [1, 5])).toBe(6);
      expect(getCellDigit(move, [8, 8])).toBe(9);
    });

    it('gives 0 for an empty cell', () => {
      expect(getCellDigit(move, [0, 0])).toBe(0);
    });
  });

  describe('getCellCandidates', () => {
    const move = moveWith({ candidates: { '1,5': [2, 7] } });

    it('reads the candidates of a cell', () => {
      expect(getCellCandidates(move, [1, 5])).toEqual([2, 7]);
    });

    it('gives none for a cell without candidates listed (a filled cell)', () => {
      expect(getCellCandidates(move, [0, 0])).toEqual([]);
    });
  });
});
