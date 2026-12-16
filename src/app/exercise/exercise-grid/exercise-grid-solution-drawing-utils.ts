/** The elements of the steps not shown yet are hidden: the grid keeps them in place. */
import { CellDigit, DrawnArrow } from '../../grid/grid-model';
import { getCandidateKey } from '../../grid/grid-cells/grid-cells-utils';
import { DisplayedSolution } from '../exercise-solution/exercise-solution-model';
import {
  getBranchTone,
  getBranches,
  getLastStepNumber,
} from '../exercise-solution/exercise-solution-utils';
import { Question, RedZone } from '../exercise-model';
import { CandidateMarks, MarkedCandidate } from './exercise-grid-solution-drawing-model';

function isAfterCurrentStep(stepNumber: number, { currentStepNumber }: DisplayedSolution): boolean {
  return stepNumber > currentStepNumber;
}

/** Keyed by `getCandidateKey`; struck then circled keeps both marks (arrow obstacle). */
export function getMarkedCandidates(
  question: Question,
  displayedSolution: DisplayedSolution | null,
): Map<string, MarkedCandidate> {
  const markedCandidates = new Map<string, MarkedCandidate>();
  if (displayedSolution === null) {
    return markedCandidates;
  }
  addCircles(markedCandidates, displayedSolution);
  addStrikes(markedCandidates, displayedSolution);
  addLastCandidateFrames(markedCandidates, question.redZone, displayedSolution);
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
  displayedSolution: DisplayedSolution,
): void {
  const branches = getBranches(displayedSolution.frames);
  displayedSolution.frames.forEach((frame, index) => {
    if (frame.kind === 'contradiction') {
      return;
    }
    const isHypothesis = frame.kind === 'hypothesis';
    const tone = isHypothesis ? 'green' : getBranchTone(branches[index]);
    const hidden = isAfterCurrentStep(index, displayedSolution);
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
  displayedSolution: DisplayedSolution,
): void {
  displayedSolution.frames.forEach((frame, index) => {
    if (frame.kind === 'contradiction') {
      return;
    }
    for (const candidate of frame.eliminations) {
      const candidateMarks = getOrCreateMarks(markedCandidates, candidate);
      if (candidateMarks.strike === undefined) {
        candidateMarks.strike = {
          tone: 'red',
          hidden: isAfterCurrentStep(index, displayedSolution),
        };
      }
    }
  });
}

/** The contradiction itself, shown with the last step only. */
function addLastCandidateFrames(
  markedCandidates: Map<string, MarkedCandidate>,
  redZone: RedZone,
  displayedSolution: DisplayedSolution,
): void {
  const hidden = isAfterCurrentStep(getLastStepNumber(displayedSolution.frames), displayedSolution);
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
export function getSolutionArrows(displayedSolution: DisplayedSolution | null): DrawnArrow[] {
  if (displayedSolution === null) {
    return [];
  }
  const { frames } = displayedSolution;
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
      hidden: isAfterCurrentStep(index, displayedSolution),
    });
  });
  return arrows;
}
