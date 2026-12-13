/** The elements of the steps not shown yet are hidden: the grid keeps them in place. */
import { CellDigit, DrawnArrow } from '../../grid/grid-model';
import { getCandidateKey } from '../../grid/grid-cells/grid-cells-utils';
import { ShownSolution } from '../exercise-solution/exercise-solution-model';
import {
  getBranchTone,
  getBranches,
  getLastStepNumber,
} from '../exercise-solution/exercise-solution-utils';
import { Question, RedZone } from '../exercise-model';
import { CandidateMarks, MarkedCandidate } from './exercise-grid-solution-drawing-model';

function isNotShownYet(stepNumber: number, { shownStepNumber }: ShownSolution): boolean {
  return stepNumber > shownStepNumber;
}

/** Keyed by `getCandidateKey`; struck then circled keeps both marks (arrow obstacle). */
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

/** The contradiction itself, shown with the last step only. */
function addLastCandidateFrames(
  markedCandidates: Map<string, MarkedCandidate>,
  redZone: RedZone,
  shownSolution: ShownSolution,
): void {
  const hidden = isNotShownYet(getLastStepNumber(shownSolution.frames), shownSolution);
  for (const { candidate, marks } of markedCandidates.values()) {
    if (isStruckOnly(marks) && isLastCandidateOfRedZone(candidate, redZone)) {
      marks.frame = { tone: 'red', hidden };
    }
  }
}

function isStruckOnly({ strike, circle }: CandidateMarks): boolean {
  return strike !== undefined && circle === undefined;
}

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

/** In step order: the arrows are routed in that order. */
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
    const cause = frames[frame.causeStepNumber];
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
