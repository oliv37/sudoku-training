import { TONE_COLORS } from '../../grid/grid-theme';
import {
  contradiction,
  forced,
  hypothesis,
  questionWith,
} from '../exercise-testing/exercise-fixtures';
import { Question } from '../exercise-model';
import {
  findSolution,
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
      expect(getStepColor(frames, 3)).toBe(TONE_COLORS.violet);
      expect(getStepColors(frames)).toEqual([
        TONE_COLORS.blue,
        TONE_COLORS.blue,
        TONE_COLORS.violet,
        TONE_COLORS.violet,
        TONE_COLORS.blue,
      ]);
    });
  });

  describe('findSolution', () => {
    const expectedSolution = [hypothesis([0, 0, 8]), forced([0, 1, 2], 0), contradiction()];
    const otherSolution = [hypothesis([0, 0, 5]), forced([1, 0, 3], 0), contradiction()];
    const question: Question = {
      ...questionWith({ candidates: { '0,0': [4, 5, 8] } }),
      expectedDigit: 8,
      solution: expectedSolution,
      otherAnswers: [{ digit: 5, solution: otherSolution, stepCount: 1 }],
    };

    it('is the solution of the expected digit', () => {
      expect(findSolution(question, 8)).toBe(expectedSolution);
    });

    it('is the solution of another accepted digit', () => {
      expect(findSolution(question, 5)).toBe(otherSolution);
    });

    it('is null for a digit that is not accepted', () => {
      expect(findSolution(question, 4)).toBeNull();
    });
  });
});
