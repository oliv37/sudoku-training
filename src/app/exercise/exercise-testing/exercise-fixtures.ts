import { Cell, CellDigit } from '../../grid/grid-model';
import { getAllCandidatesDrawnByCell } from '../exercise-cells/exercise-cells-utils';
import { Move, RedZone } from '../exercise-model';
import {
  ContradictionFrame,
  ForcedFrame,
  HypothesisFrame,
} from '../exercise-solution/exercise-solution-model';

/** Digits and candidates keyed "r,c"; the fields not given are left empty. */
export function moveWith({
  digits = {},
  placed = {},
  candidates = {},
  underlined = [],
  eliminated = [],
  startCell = [0, 0],
  redZone = { kind: 'cell', name: 'R9C9', digit: null, cells: [[8, 8]] },
  eliminatedDigit = 0,
}: {
  digits?: Record<string, number>;
  /** Digits placed since the starting grid; `digits` are those of the starting grid. */
  placed?: Record<string, number>;
  candidates?: Record<string, number[]>;
  underlined?: CellDigit[];
  eliminated?: CellDigit[];
  startCell?: Cell;
  redZone?: RedZone;
  eliminatedDigit?: number;
}): Move {
  const digitsByCell = new Array<number>(81).fill(0);
  const candidatesByCell: number[][] = [];
  for (let index = 0; index < 81; index++) {
    candidatesByCell.push([]);
  }
  for (const [key, digit] of Object.entries(digits)) {
    digitsByCell[getCellIndex(key)] = digit;
  }
  const placedByCell = new Array<boolean>(81).fill(false);
  for (const [key, digit] of Object.entries(placed)) {
    digitsByCell[getCellIndex(key)] = digit;
    placedByCell[getCellIndex(key)] = true;
  }
  for (const [key, cellCandidates] of Object.entries(candidates)) {
    candidatesByCell[getCellIndex(key)] = cellCandidates;
  }
  return {
    digits: digitsByCell,
    placed: placedByCell,
    candidates: candidatesByCell,
    underlined,
    eliminated,
    allCandidatesDrawn: getAllCandidatesDrawnByCell({
      digits: digitsByCell,
      candidates: candidatesByCell,
      eliminated,
    }),
    startCell,
    redZone,
    eliminatedDigit,
    solution: [],
    stepCount: 0,
  };
}

/** Index r × 9 + c of the cell keyed "r,c". */
function getCellIndex(key: string): number {
  const [r, c] = key.split(',').map(Number);
  return r * 9 + c;
}

/** Frame 0 of a chain: the hypothesis. */
export function hypothesis(placement: CellDigit, eliminations: CellDigit[] = []): HypothesisFrame {
  return { kind: 'hypothesis', placement, eliminations };
}

export function forced(
  placement: CellDigit,
  causeStepNumber: number,
  eliminations: CellDigit[] = [],
): ForcedFrame {
  return { kind: 'forced', placement, eliminations, causeStepNumber };
}

/** Last frame of a chain: the contradiction. */
export function contradiction(): ContradictionFrame {
  return { kind: 'contradiction', cells: [] };
}
