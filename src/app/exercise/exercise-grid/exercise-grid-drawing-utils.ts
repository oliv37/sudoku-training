import {
  CellDigit,
  GridDrawing,
  DrawnCandidate,
  DrawnDigit,
  DrawnZone,
  ZoneOutline,
} from '../../grid/grid-model';
import { getCandidateKey } from '../../grid/grid-cells/grid-cells-utils';
import { getCellCandidates, getCellDigit } from '../exercise-cells/exercise-cells-utils';
import { ShownSolution } from '../exercise-solution/exercise-solution-model';
import { Question, RedZone } from '../exercise-model';
import { MarkedCandidate } from './exercise-grid-solution-drawing-model';
import { getSolutionArrows, getMarkedCandidates } from './exercise-grid-solution-drawing-utils';

/** `shownSolution`: null before the user answers. */
export function getGridDrawing(
  question: Question,
  shownSolution: ShownSolution | null,
): Required<GridDrawing> {
  const markedCandidates = getMarkedCandidates(question, shownSolution);
  return {
    digits: getDrawnDigits(question),
    candidates: [
      ...getDrawnCandidates(question, markedCandidates),
      ...question.eliminated.map(toEliminatedCandidate),
    ],
    zones: getDrawnZones(question),
    arrows: getSolutionArrows(shownSolution),
  };
}

function getDrawnDigits(question: Question): DrawnDigit[] {
  const digits: DrawnDigit[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const digit = getCellDigit(question, [r, c]);
      if (digit !== 0) {
        digits.push({ cell: [r, c], digit });
      }
    }
  }
  return digits;
}

/** Row by row: also the order in which the arrows avoid the marks. */
function getDrawnCandidates(
  question: Question,
  markedCandidates: Map<string, MarkedCandidate>,
): DrawnCandidate[] {
  const underlinedKeys = new Set(question.underlined.map(getCandidateKey));
  const candidates: DrawnCandidate[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (getCellDigit(question, [r, c]) !== 0) {
        continue;
      }
      for (const digit of getCellCandidates(question, [r, c])) {
        const key = getCandidateKey([r, c, digit]);
        const underlined = underlinedKeys.has(key);
        const marks = markedCandidates.get(key)?.marks ?? {};
        candidates.push({ candidate: [r, c, digit], underlined, ...marks });
      }
    }
  }
  return candidates;
}

/** Grey and struck; the strike tone is not drawn on a greyed candidate. */
function toEliminatedCandidate(candidate: CellDigit): DrawnCandidate {
  return { candidate, greyed: true, strike: { tone: 'red' } };
}

/** The red zone, then the green start cell on top of it. */
function getDrawnZones(question: Question): DrawnZone[] {
  const drawnRedZone: DrawnZone = {
    cells: question.redZone.cells,
    fill: 'red-hatched',
    outline: getRedZoneOutline(question.redZone),
  };
  const drawnStartCell: DrawnZone = {
    cells: [question.startCell],
    fill: 'green',
    outline: 'solid',
  };
  return [drawnRedZone, drawnStartCell];
}

function getRedZoneOutline(redZone: RedZone): ZoneOutline {
  if (redZone.kind === 'unit') {
    return 'dashed';
  }
  return 'solid';
}
