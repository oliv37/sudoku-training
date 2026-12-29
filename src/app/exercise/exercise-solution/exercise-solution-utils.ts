import { Tone } from '../../grid/grid-model';
import { TONE_COLORS } from '../../grid/grid-theme';
import { Question } from '../exercise-model';
import { Frame } from './exercise-solution-model';

/** The number of the last forced placement; 0 if there is none. */
export function getLastStepNumber(frames: Frame[]): number {
  let lastStepNumber = 0;
  frames.forEach((frame, index) => {
    if (frame.kind === 'forced') {
      lastStepNumber = index;
    }
  });
  return lastStepNumber;
}

/** Indexed like `frames`; each direct consequence of the hypothesis starts a new branch. */
export function getBranches(frames: Frame[]): number[] {
  const branches: number[] = [];
  let nextBranch = 0;
  frames.forEach((frame, index) => {
    if (frame.kind !== 'forced') {
      return;
    }
    if (frame.causeStepNumber === 0) {
      branches[index] = nextBranch;
      nextBranch++;
    } else {
      branches[index] = branches[frame.causeStepNumber];
    }
  });
  return branches;
}

/** The branch colors of the reference renderer, used in turn. */
const BRANCH_TONES: Tone[] = ['blue', 'violet', 'orange', 'teal'];

export function getBranchTone(branch: number): Tone {
  return BRANCH_TONES[branch % BRANCH_TONES.length];
}

/** The color of its badge on the grid (step 1 or more). */
export function getStepColor(frames: Frame[], stepNumber: number): string {
  const branch = getBranches(frames)[stepNumber];
  return TONE_COLORS[getBranchTone(branch)];
}

/** Steps 1 to the last one, at index 0 to N - 1. */
export function getStepColors(frames: Frame[]): string[] {
  const stepColors: string[] = [];
  for (let stepNumber = 1; stepNumber <= getLastStepNumber(frames); stepNumber++) {
    stepColors.push(getStepColor(frames, stepNumber));
  }
  return stepColors;
}

/** The expected answer or one of the other accepted answers. */
export function findSolution(question: Question, digit: number): Frame[] | null {
  if (digit === question.expectedDigit) {
    return question.solution;
  }
  const otherAnswer = question.otherAnswers.find((other) => other.digit === digit);
  if (otherAnswer === undefined) {
    return null;
  }
  return otherAnswer.solution;
}
