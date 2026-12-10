import { getCandidateKey, getCellKey, getCellName } from './grid-cells-utils';

describe('grid cells', () => {
  describe('getCellName', () => {
    it('names a cell RxCy, counting rows and columns from 1', () => {
      expect(getCellName([0, 0])).toBe('R1C1');
      expect(getCellName([1, 5])).toBe('R2C6');
      expect(getCellName([8, 8])).toBe('R9C9');
    });
  });

  describe('keys', () => {
    it('key a cell "r,c", counting from 0', () => {
      expect(getCellKey([1, 5])).toBe('1,5');
    });

    it('key a candidate "r,c,digit"', () => {
      expect(getCandidateKey([1, 5, 7])).toBe('1,5,7');
    });
  });
});
