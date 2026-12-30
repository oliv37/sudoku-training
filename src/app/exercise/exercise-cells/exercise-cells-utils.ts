import { Cell } from '../../grid/grid-model';
import { Move } from '../exercise-model';

type MoveCells = Pick<Move, 'digits' | 'candidates' | 'eliminated'>;

/** 0 when the cell is empty. */
export function getCellDigit(move: MoveCells, [r, c]: Cell): number {
  return move.digits[r * 9 + c];
}

/** None for a filled cell. */
export function getCellCandidates(move: MoveCells, [r, c]: Cell): number[] {
  return move.candidates[r * 9 + c];
}

export function hasAllCandidatesDrawn(move: Move, [r, c]: Cell): boolean {
  return move.allCandidatesDrawn[r * 9 + c];
}

/** Row by row (index r × 9 + c), as `Move.allCandidatesDrawn`. */
export function getAllCandidatesDrawnByCell(move: MoveCells): boolean[] {
  const allCandidatesDrawnByCell: boolean[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      allCandidatesDrawnByCell.push(isEveryPossibleDigitDrawn(move, [r, c]));
    }
  }
  return allCandidatesDrawnByCell;
}

function isEveryPossibleDigitDrawn(move: MoveCells, cell: Cell): boolean {
  const drawnCandidates = getCellCandidates(move, cell);
  if (drawnCandidates.length === 0) {
    return false;
  }
  for (const digit of getPossibleDigits(move, cell)) {
    if (!drawnCandidates.includes(digit)) {
      return false;
    }
  }
  return true;
}

/** The digits not placed in the row, column or box of the cell, and not eliminated from it. */
function getPossibleDigits(move: MoveCells, cell: Cell): number[] {
  const placedDigits = getPlacedDigitsAround(move, cell);
  const eliminatedDigits = getEliminatedDigits(move, cell);
  const possibleDigits: number[] = [];
  for (let digit = 1; digit <= 9; digit++) {
    if (!placedDigits.has(digit) && !eliminatedDigits.has(digit)) {
      possibleDigits.push(digit);
    }
  }
  return possibleDigits;
}

function getPlacedDigitsAround(move: MoveCells, [r, c]: Cell): Set<number> {
  const firstRowOfBox = Math.floor(r / 3) * 3;
  const firstColumnOfBox = Math.floor(c / 3) * 3;
  const placedDigits = new Set<number>();
  for (let index = 0; index < 9; index++) {
    placedDigits.add(getCellDigit(move, [r, index]));
    placedDigits.add(getCellDigit(move, [index, c]));
    const boxCell: Cell = [firstRowOfBox + Math.floor(index / 3), firstColumnOfBox + (index % 3)];
    placedDigits.add(getCellDigit(move, boxCell));
  }
  return placedDigits;
}

function getEliminatedDigits(move: MoveCells, [r, c]: Cell): Set<number> {
  const eliminatedDigits = new Set<number>();
  for (const [eliminatedRow, eliminatedColumn, digit] of move.eliminated) {
    if (eliminatedRow === r && eliminatedColumn === c) {
      eliminatedDigits.add(digit);
    }
  }
  return eliminatedDigits;
}
