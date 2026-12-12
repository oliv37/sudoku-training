/**
 * The grid drawing of a question: placed digits, candidates, and the question marks (red zone,
 * green start cell). Once the solution is shown, its part of the drawing (greyed cells, marks,
 * arrows) comes from exercise-grid-solution-drawing-utils.ts.
 */
import {
  GridDrawing,
  DrawnCandidate,
  DrawnDigit,
  DrawnZone,
  ZoneOutline,
} from '../../grid/grid-model';
import { getCandidateKey, getCellKey } from '../../grid/grid-cells/grid-cells-utils';
import { getCellCandidates, getCellDigit } from '../exercise-cells/exercise-cells-utils';
import { ShownSolution } from '../exercise-solution/exercise-solution-model';
import { ExerciseQuestionData, RedZone } from '../exercise-model';
import { MarkedCandidate } from './exercise-grid-solution-drawing-model';
import {
  getGreyedCells,
  getSolutionArrows,
  getSolutionMarks,
} from './exercise-grid-solution-drawing-utils';

/** `shownSolution`: the solution shown on the grid and its step reached; null before the user answers. */
export function getGridDrawing(
  question: ExerciseQuestionData,
  shownSolution: ShownSolution | null,
): Required<GridDrawing> {
  const greyedCells = getGreyedCells(question, shownSolution);
  const solutionMarks = getSolutionMarks(question, shownSolution);
  return {
    digits: getDrawnDigits(question),
    candidates: getDrawnCandidates(question, greyedCells, solutionMarks),
    zones: getDrawnZones(question),
    arrows: getSolutionArrows(shownSolution),
  };
}

/** Placed digits, row by row. */
function getDrawnDigits(question: ExerciseQuestionData): DrawnDigit[] {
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

/**
 * Candidates of the empty cells, row by row, underlined when listed in `underlined`, greyed and
 * marked as the solution says. Row by row is also the order in which the arrows avoid the marks.
 */
function getDrawnCandidates(
  question: ExerciseQuestionData,
  greyedCells: Set<string>,
  solutionMarks: Map<string, MarkedCandidate>,
): DrawnCandidate[] {
  const underlinedKeys = new Set(question.underlined.map(getCandidateKey));
  const candidates: DrawnCandidate[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (getCellDigit(question, [r, c]) !== 0) {
        continue;
      }
      const greyed = greyedCells.has(getCellKey([r, c]));
      for (const digit of getCellCandidates(question, [r, c])) {
        const key = getCandidateKey([r, c, digit]);
        const underlined = underlinedKeys.has(key);
        const marks = solutionMarks.get(key)?.marks ?? {};
        candidates.push({ candidate: [r, c, digit], underlined, greyed, ...marks });
      }
    }
  }
  return candidates;
}

/** The red zone, then the green start cell on top of it. */
function getDrawnZones(question: ExerciseQuestionData): DrawnZone[] {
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

/** Dashed around a whole unit, solid around a single cell. */
function getRedZoneOutline(redZone: RedZone): ZoneOutline {
  if (redZone.kind === 'unit') {
    return 'dashed';
  }
  return 'solid';
}
