import { Cell, Tone } from '../../grid/grid-model';
import { getCellKey } from '../../grid/grid-cells/grid-cells-utils';
import { TONE_COLORS } from '../../grid/grid-theme';
import { Frame } from './exercise-solution-model';

/** Index of the last forced placement; 0 if there is none. */
export function getLastStep(frames: Frame[]): number {
  let last = 0;
  frames.forEach((frame, index) => {
    if (frame.kind === 'forced') {
      last = index;
    }
  });
  return last;
}

/** Indexed like `frames`; each direct consequence of the hypothesis starts a new branch. */
export function getBranches(frames: Frame[]): number[] {
  const branches: number[] = [];
  let nextBranch = 0;
  frames.forEach((frame, index) => {
    if (frame.kind !== 'forced') {
      return;
    }
    if (frame.causeStep === 0) {
      branches[index] = nextBranch;
      nextBranch++;
    } else {
      branches[index] = branches[frame.causeStep];
    }
  });
  return branches;
}

/** The branch colors of the reference renderer, used in turn. */
const BRANCH_TONES: Tone[] = ['blue', 'violet', 'orange', 'teal'];

export function getBranchTone(branch: number): Tone {
  return BRANCH_TONES[branch % BRANCH_TONES.length];
}

export function getSolutionSteps(frames: Frame[]): { step: number; color: string }[] {
  const branches = getBranches(frames);
  const steps: { step: number; color: string }[] = [];
  frames.forEach((frame, index) => {
    if (frame.kind === 'forced') {
      steps.push({ step: index, color: TONE_COLORS[getBranchTone(branches[index])] });
    }
  });
  return steps;
}

/** As `getCellKey` strings: the red zone and the cells of the chain. */
export function getInvolvedCells(frames: Frame[], redZoneCells: Cell[]): Set<string> {
  const involvedCells = new Set<string>();
  for (const cell of redZoneCells) {
    involvedCells.add(getCellKey(cell));
  }
  for (const frame of frames) {
    if (frame.kind === 'contradiction') {
      continue;
    }
    const [r, c] = frame.placement;
    involvedCells.add(getCellKey([r, c]));
  }
  return involvedCells;
}
