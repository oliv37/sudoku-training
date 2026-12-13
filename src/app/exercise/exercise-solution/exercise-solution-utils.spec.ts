import { Cell } from '../../grid/grid-model';
import { TONE_COLORS } from '../../grid/grid-theme';
import { contradiction, forced, hypothesis } from '../exercise-testing/exercise-fixtures';
import {
  getBranches,
  getInvolvedCells,
  getLastStep,
  getSolutionSteps,
} from './exercise-solution-utils';
import { Frame } from './exercise-solution-model';

describe('exercise solution', () => {
  describe('getLastStep', () => {
    it('is the last forced placement, the frame before the contradiction', () => {
      const frames = [
        hypothesis([0, 0, 5]),
        forced([1, 1, 2], 0),
        forced([2, 2, 3], 1),
        contradiction(),
      ];
      expect(getLastStep(frames)).toBe(2);
    });

    it('is 0 when the hypothesis leads directly to the contradiction', () => {
      const frames = [hypothesis([0, 0, 5]), contradiction()];
      expect(getLastStep(frames)).toBe(0);
    });
  });

  describe('branches', () => {
    // Two direct consequences of the hypothesis (steps 1 and 3), each followed by another step.
    const frames: Frame[] = [
      hypothesis([0, 0, 5]),
      forced([1, 1, 2], 0),
      forced([2, 2, 3], 1),
      forced([3, 3, 4], 0),
      forced([4, 4, 6], 3),
      forced([5, 5, 7], 2),
      contradiction(),
    ];

    it('starts a new branch for each direct consequence of the hypothesis', () => {
      const branches = getBranches(frames);
      expect(branches[1]).toBe(0);
      expect(branches[3]).toBe(1);
    });

    it('puts any other placement in the branch of the placement that caused it', () => {
      const branches = getBranches(frames);
      expect(branches[2]).toBe(0);
      expect(branches[4]).toBe(1);
      expect(branches[5]).toBe(0);
    });

    it('gives no branch to the hypothesis and the contradiction', () => {
      const branches = getBranches(frames);
      expect(branches[0]).toBeUndefined();
      expect(branches[6]).toBeUndefined();
    });

    it('numbers the steps with the color of their branch', () => {
      const firstBranch = TONE_COLORS.blue;
      const secondBranch = TONE_COLORS.violet;
      expect(getSolutionSteps(frames)).toEqual([
        { step: 1, color: firstBranch },
        { step: 2, color: firstBranch },
        { step: 3, color: secondBranch },
        { step: 4, color: secondBranch },
        { step: 5, color: firstBranch },
      ]);
    });
  });

  describe('involved cells', () => {
    it('are the red zone and the cells of the chain', () => {
      const frames = [hypothesis([0, 0, 5]), forced([1, 1, 2], 0), contradiction()];
      const redZone: Cell[] = [[8, 8]];

      expect(getInvolvedCells(frames, redZone)).toEqual(new Set(['8,8', '0,0', '1,1']));
    });
  });
});
