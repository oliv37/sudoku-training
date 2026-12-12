import { Cell, Tone } from '../../grid/grid-model';
import { getCellKey } from '../../grid/grid-cells/grid-cells-utils';
import { TONE_COLORS } from '../../grid/grid-theme';
import { getCellCandidates } from '../exercise-cells/exercise-cells-utils';
import { Question } from '../exercise-model';
import { Frame, Unit } from './exercise-solution-model';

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

/** As `getCellKey` strings: the red zone, the chain and the cells justifying a hidden single. */
export function getInvolvedCells(
  question: Question,
  frames: Frame[],
  redZoneCells: Cell[],
): Set<string> {
  const involvedCells = new Set<string>();
  for (const cell of redZoneCells) {
    involvedCells.add(getCellKey(cell));
  }
  for (const frame of frames) {
    if (frame.kind === 'contradiction') {
      continue;
    }
    const [r, c, digit] = frame.placement;
    involvedCells.add(getCellKey([r, c]));
    for (const unitCell of getCellsJustifyingHiddenSingle(question, frame, digit)) {
      involvedCells.add(getCellKey(unitCell));
    }
  }
  return involvedCells;
}

/** The cells of its unit that still hold the digit; none for a naked single or the hypothesis. */
function getCellsJustifyingHiddenSingle(question: Question, frame: Frame, digit: number): Cell[] {
  const unit = findHiddenSingleUnit(frame);
  if (unit === null) {
    return [];
  }
  return getAllCells().filter(
    (cell) => isInUnit(cell, unit) && getCellCandidates(question, cell).includes(digit),
  );
}

function findHiddenSingleUnit(frame: Frame): Unit | null {
  if (frame.kind !== 'forced' || frame.reason.kind !== 'hidden-single') {
    return null;
  }
  return frame.reason.unit;
}

function isInUnit([r, c]: Cell, unit: Unit): boolean {
  switch (unit.kind) {
    case 'row':
      return r === unit.index;
    case 'column':
      return c === unit.index;
    case 'box':
      return getBox([r, c]) === unit.index;
  }
}

/** 0..8, numbered row by row. */
function getBox([r, c]: Cell): number {
  const boxRow = Math.floor(r / 3);
  const boxColumn = Math.floor(c / 3);
  return boxRow * 3 + boxColumn;
}

function getAllCells(): Cell[] {
  const cells: Cell[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      cells.push([r, c]);
    }
  }
  return cells;
}
