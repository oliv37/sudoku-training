import {
  CandidateFrame,
  CellDigit,
  GridDrawing,
  DrawnCandidate,
  DrawnDigit,
  DrawnZone,
  ZoneOutline,
} from '../../grid/grid-model';
import { getCandidateKey } from '../../grid/grid-cells/grid-cells-utils';
import {
  getCellCandidates,
  getCellDigit,
  hasAllCandidatesDrawn,
} from '../exercise-cells/exercise-cells-utils';
import { DisplayedSolution } from '../exercise-solution/exercise-solution-model';
import { Move, RedZone } from '../exercise-model';
import { CandidateMarks, MarkedCandidate } from './exercise-grid-solution-drawing-model';
import { getSolutionArrows, getMarkedCandidates } from './exercise-grid-solution-drawing-utils';

/** `displayedSolution`: null while the solution is hidden. */
export function getGridDrawing(
  move: Move,
  displayedSolution: DisplayedSolution | null,
): Required<GridDrawing> {
  const markedCandidates = getMarkedCandidates(move, displayedSolution);
  return {
    digits: getDrawnDigits(move),
    candidates: [
      ...getDrawnCandidates(move, markedCandidates),
      ...move.eliminated.map(toEliminatedCandidate),
    ],
    zones: getDrawnZones(move),
    arrows: getSolutionArrows(displayedSolution),
  };
}

function getDrawnDigits(move: Move): DrawnDigit[] {
  const digits: DrawnDigit[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const digit = getCellDigit(move, [r, c]);
      if (digit !== 0) {
        digits.push({ cell: [r, c], digit, placed: move.placed[r * 9 + c] });
      }
    }
  }
  return digits;
}

/** Row by row: also the order in which the arrows avoid the marks. */
function getDrawnCandidates(
  move: Move,
  markedCandidates: Map<string, MarkedCandidate>,
): DrawnCandidate[] {
  const underlinedKeys = new Set(move.underlined.map(getCandidateKey));
  const candidates: DrawnCandidate[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (getCellDigit(move, [r, c]) !== 0) {
        continue;
      }
      const allCandidatesDrawn = hasAllCandidatesDrawn(move, [r, c]);
      for (const digit of getCellCandidates(move, [r, c])) {
        const key = getCandidateKey([r, c, digit]);
        const underlined = underlinedKeys.has(key);
        const marks = markedCandidates.get(key)?.marks ?? {};
        const frame = getCandidateFrame(marks, allCandidatesDrawn);
        candidates.push({ candidate: [r, c, digit], underlined, ...marks, frame });
      }
    }
  }
  return candidates;
}

/** The grey square of a cell with all its candidates drawn, under a red square still hidden. */
function getCandidateFrame(
  marks: CandidateMarks,
  allCandidatesDrawn: boolean,
): CandidateFrame | undefined {
  const redFrameShown = marks.frame !== undefined && marks.frame.hidden !== true;
  if (redFrameShown || !allCandidatesDrawn) {
    return marks.frame;
  }
  return { tone: 'grey' };
}

function toEliminatedCandidate(candidate: CellDigit): DrawnCandidate {
  return { candidate, greyed: true, strike: { tone: 'red' } };
}

/** The red zone, then the green start cell on top of it. */
function getDrawnZones(move: Move): DrawnZone[] {
  const drawnRedZone: DrawnZone = {
    cells: move.redZone.cells,
    fill: 'red-hatched',
    outline: getRedZoneOutline(move.redZone),
  };
  const drawnStartCell: DrawnZone = {
    cells: [move.startCell],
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
