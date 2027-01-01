import { TONE_COLORS } from '../../shared/tone/tone-colors';
import { contradiction, forced, hypothesis } from '../exercise-testing/exercise-fixtures';
import {
  getBranches,
  getLastStepNumber,
  getStepColor,
  getStepColors,
} from './exercise-solution-utils';
import { Frame } from './exercise-solution-model';

describe('exercise solution', () => {
  describe('getLastStepNumber', () => {
    it('is the last forced placement, the frame before the contradiction', () => {
      const frames = [
        hypothesis([0, 0, 5]),
        forced([1, 1, 2], 0),
        forced([2, 2, 3], 1),
        contradiction(),
      ];
      expect(getLastStepNumber(frames)).toBe(2);
    });

    it('is 0 when the hypothesis leads directly to the contradiction', () => {
      const frames = [hypothesis([0, 0, 5]), contradiction()];
      expect(getLastStepNumber(frames)).toBe(0);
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

    it('colors each step like its branch', () => {
      expect(getStepColor(frames, 3)).toBe(TONE_COLORS.orange);
      expect(getStepColors(frames)).toEqual([
        TONE_COLORS.fuchsia,
        TONE_COLORS.fuchsia,
        TONE_COLORS.orange,
        TONE_COLORS.orange,
        TONE_COLORS.fuchsia,
      ]);
    });
  });
});
