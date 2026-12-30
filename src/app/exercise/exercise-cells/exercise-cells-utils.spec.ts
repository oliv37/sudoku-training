import {
  getAllCandidatesDrawnByCell,
  getCellCandidates,
  getCellDigit,
  hasAllCandidatesDrawn,
} from './exercise-cells-utils';
import { Move } from '../exercise-model';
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

  describe('getAllCandidatesDrawnByCell', () => {
    // R1C1 sees 1 and 2 in its row, 3 and 4 in its column, 5 and 6 in its box: 7, 8, 9 are left.
    const digits = { '0,5': 1, '0,8': 2, '4,0': 3, '8,0': 4, '1,1': 5, '2,2': 6 };

    function hasR1C1AllCandidatesDrawn(move: Move): boolean {
      return getAllCandidatesDrawnByCell(move)[0];
    }

    it('is true for a cell where every digit left in the row, column and box is drawn', () => {
      const move = moveWith({ digits, candidates: { '0,0': [7, 8, 9] } });
      expect(hasR1C1AllCandidatesDrawn(move)).toBe(true);
    });

    it('is false for a cell where a digit left is not drawn', () => {
      const move = moveWith({ digits, candidates: { '0,0': [7, 8] } });
      expect(hasR1C1AllCandidatesDrawn(move)).toBe(false);
    });

    it('leaves out the digits eliminated from the cell', () => {
      const move = moveWith({ digits, candidates: { '0,0': [7, 8] }, eliminated: [[0, 0, 9]] });
      expect(hasR1C1AllCandidatesDrawn(move)).toBe(true);
    });

    it('does not leave out a digit eliminated from another cell', () => {
      const move = moveWith({ digits, candidates: { '0,0': [7, 8] }, eliminated: [[0, 1, 9]] });
      expect(hasR1C1AllCandidatesDrawn(move)).toBe(false);
    });

    it('is false for a cell without candidates drawn', () => {
      expect(hasR1C1AllCandidatesDrawn(moveWith({ digits }))).toBe(false);
    });
  });

  describe('hasAllCandidatesDrawn', () => {
    it('reads the value of the cell, row by row', () => {
      const move = moveWith({ digits: { '0,1': 1, '0,2': 2 }, candidates: { '0,0': [8] } });
      move.allCandidatesDrawn[14] = true;
      expect(hasAllCandidatesDrawn(move, [1, 5])).toBe(true);
      expect(hasAllCandidatesDrawn(move, [0, 0])).toBe(false);
    });
  });
});
