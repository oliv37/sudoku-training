/**
 * The part of the grid drawing that comes from the solution shown: the cells it does not involve
 * greyed, the hypothesis and the forced placements circled, the eliminated candidates struck, the
 * last candidates of the red zone framed, and arrows from each placement to the placements it
 * forces. The elements of the steps not shown yet are hidden: the grid keeps them in place, so
 * nothing moves when they appear. Each function gives nothing before the user answers (no
 * solution shown). Assembled with the question in exercise-grid-drawing-utils.ts.
 */
import { CellDigit, DrawnArrow } from '../../grid/grid-model';
import { getCandidateKey, getCellKey } from '../../grid/grid-cells/grid-cells-utils';
import { ShownSolution } from '../exercise-solution/exercise-solution-model';
import {
  getBranchTone,
  getBranches,
  getInvolvedCells,
  getLastStep,
} from '../exercise-solution/exercise-solution-utils';
import { Question, RedZone } from '../exercise-model';
import { CandidateMarks, MarkedCandidate } from './exercise-grid-solution-drawing-model';

/**
 * Cells whose candidates are greyed, as `getCellKey` strings: none before the solution is shown,
 * then every cell the solution does not involve.
 */
export function getGreyedCells(
  question: Question,
  shownSolution: ShownSolution | null,
): Set<string> {
  const greyedCells = new Set<string>();
  if (shownSolution === null) {
    return greyedCells;
  }
  // Those of the whole solution, whatever the step shown: the greyed cells do not change.
  const involvedCells = getInvolvedCells(question, shownSolution.frames, question.redZone.cells);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (!involvedCells.has(getCellKey([r, c]))) {
        greyedCells.add(getCellKey([r, c]));
      }
    }
  }
  return greyedCells;
}

/** An element of the step `step` is hidden until the solution is shown up to that step. */
function isNotShownYet(step: number, { shownStep }: ShownSolution): boolean {
  return step > shownStep;
}

/**
 * Marks of the solution, keyed by `getCandidateKey`; none before the user answers.
 * As in the reference renderer, a candidate struck then circled keeps both marks: the grid draws
 * only its circle, but its strike still counts as an obstacle for the arrows.
 */
export function getMarkedCandidates(
  question: Question,
  shownSolution: ShownSolution | null,
): Map<string, MarkedCandidate> {
  const markedCandidates = new Map<string, MarkedCandidate>();
  if (shownSolution === null) {
    return markedCandidates;
  }
  addCircles(markedCandidates, shownSolution);
  addStrikes(markedCandidates, shownSolution);
  addLastCandidateFrames(markedCandidates, question.redZone, shownSolution);
  return markedCandidates;
}

/** The marks of a candidate, created empty the first time the candidate is marked. */
function getOrCreateMarks(
  markedCandidates: Map<string, MarkedCandidate>,
  candidate: CellDigit,
): CandidateMarks {
  const key = getCandidateKey(candidate);
  let markedCandidate = markedCandidates.get(key);
  if (markedCandidate === undefined) {
    markedCandidate = { candidate, marks: {} };
    markedCandidates.set(key, markedCandidate);
  }
  return markedCandidate.marks;
}

/** The hypothesis circled in green (bold), each forced placement in the tone of its branch. */
function addCircles(
  markedCandidates: Map<string, MarkedCandidate>,
  shownSolution: ShownSolution,
): void {
  const branches = getBranches(shownSolution.frames);
  shownSolution.frames.forEach((frame, index) => {
    if (frame.kind === 'contradiction') {
      return;
    }
    const isHypothesis = frame.kind === 'hypothesis';
    const tone = isHypothesis ? 'green' : getBranchTone(branches[index]);
    const hidden = isNotShownYet(index, shownSolution);
    getOrCreateMarks(markedCandidates, frame.placement).circle = {
      tone,
      bold: isHypothesis,
      hidden,
    };
  });
}

/** Each eliminated candidate struck once, at the first step that eliminates it. */
function addStrikes(
  markedCandidates: Map<string, MarkedCandidate>,
  shownSolution: ShownSolution,
): void {
  shownSolution.frames.forEach((frame, index) => {
    if (frame.kind === 'contradiction') {
      return;
    }
    for (const candidate of frame.eliminations) {
      const candidateMarks = getOrCreateMarks(markedCandidates, candidate);
      if (candidateMarks.strike === undefined) {
        candidateMarks.strike = { tone: 'red', hidden: isNotShownYet(index, shownSolution) };
      }
    }
  });
}

/**
 * The last candidates of the red zone, struck by the chain: the contradiction itself, framed in red
 * and shown with the last step only.
 */
function addLastCandidateFrames(
  markedCandidates: Map<string, MarkedCandidate>,
  redZone: RedZone,
  shownSolution: ShownSolution,
): void {
  const hidden = isNotShownYet(getLastStep(shownSolution.frames), shownSolution);
  for (const { candidate, marks } of markedCandidates.values()) {
    if (isStruckOnly(marks) && isLastCandidateOfRedZone(candidate, redZone)) {
      marks.frame = { tone: 'red', hidden };
    }
  }
}

/** Struck by the chain, but not placed by it. */
function isStruckOnly({ strike, circle }: CandidateMarks): boolean {
  return strike !== undefined && circle === undefined;
}

/** Whether a candidate is one of those that disappear from the red zone. */
function isLastCandidateOfRedZone([r, c, digit]: CellDigit, redZone: RedZone): boolean {
  const isInRedZone = redZone.cells.some(
    ([zoneRow, zoneColumn]) => zoneRow === r && zoneColumn === c,
  );
  if (!isInRedZone) {
    return false;
  }
  // A single cell loses all its candidates; a unit loses one digit.
  if (redZone.kind === 'cell') {
    return true;
  }
  return digit === redZone.digit;
}

/**
 * One arrow per forced placement, from the placement that causes it, numbered by its step, in the
 * tone of its branch; none before the user answers. In step order: the arrows are routed in that
 * order.
 */
export function getSolutionArrows(shownSolution: ShownSolution | null): DrawnArrow[] {
  if (shownSolution === null) {
    return [];
  }
  const { frames } = shownSolution;
  const branches = getBranches(frames);
  const arrows: DrawnArrow[] = [];
  frames.forEach((frame, index) => {
    if (frame.kind !== 'forced') {
      return;
    }
    const cause = frames[frame.causeStep];
    if (cause === undefined || cause.kind === 'contradiction') {
      return;
    }
    arrows.push({
      from: cause.placement,
      to: frame.placement,
      tone: getBranchTone(branches[index]),
      label: String(index),
      hidden: isNotShownYet(index, shownSolution),
    });
  });
  return arrows;
}
