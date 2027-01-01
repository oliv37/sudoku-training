import { Cell, CellDigit } from '../../grid/grid-model';
import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { Puzzle } from '../../puzzle/puzzle-model';
import { getAllCandidatesDrawnByCell } from '../exercise-cells/exercise-cells-utils';
import { ExerciseContent, Move, RedZone } from '../exercise-model';
import { Frame } from '../exercise-solution/exercise-solution-model';
import { ExerciseFile, MoveFile, TargetFile, UnitTargetFile } from './exercise-file-model';

/** "/data/puzzle/YYYY-MM-DD/vX_Y/exercises-YYYY-MM-DD-S.json". */
export function getExerciseFileUrl(puzzle: Puzzle, seriesNumber: number): string {
  const folder = `/data/puzzle/${puzzle.date}/${puzzle.version}`;
  return `${folder}/exercises-${puzzle.date}-${seriesNumber}.json`;
}

/** Not validated: the file comes from our own export. */
export function parseExerciseFile(file: unknown): ExerciseContent {
  return toExercise(file as ExerciseFile);
}

function toExercise(file: ExerciseFile): ExerciseContent {
  const startingDigits = toDigits(file.grid);
  return {
    date: file.date,
    moves: file.exercises.map((move) => toMove(move, startingDigits)),
  };
}

function toMove(move: MoveFile, startingDigits: number[]): Move {
  const redZone = toRedZone(move.target);
  const digits = toDigits(move.values);
  const candidates = toCandidatesByCell(move.candidates);
  const eliminated = move.eliminated;
  return {
    digits,
    placed: getPlacedByCell(digits, startingDigits),
    candidates,
    underlined: move.underlined,
    eliminated,
    allCandidatesDrawn: getAllCandidatesDrawnByCell({ digits, candidates, eliminated }),
    startCell: move.hypothesis.cell,
    redZone,
    eliminatedDigit: move.hypothesis.digit,
    solution: toSolution(move, redZone),
    stepCount: move.steps.length,
  };
}

function toDigits(values: string): number[] {
  return [...values].map(Number);
}

function getPlacedByCell(digits: number[], startingDigits: number[]): boolean[] {
  const placedByCell: boolean[] = [];
  for (let index = 0; index < 81; index++) {
    const filled = digits[index] !== 0;
    const emptyAtStart = startingDigits[index] === 0;
    placedByCell.push(filled && emptyAtStart);
  }
  return placedByCell;
}

/** Row by row (index r × 9 + c); none for a cell absent from the file. */
function toCandidatesByCell(candidates: CellDigit[]): number[][] {
  const candidatesByCell: number[][] = [];
  for (let index = 0; index < 81; index++) {
    candidatesByCell.push([]);
  }
  for (const [r, c, digit] of candidates) {
    candidatesByCell[r * 9 + c].push(digit);
  }
  return candidatesByCell;
}

function toRedZone(target: TargetFile): RedZone {
  if (target.type === 'cell') {
    return { kind: 'cell', name: getCellName(target.cell), digit: null, cells: [target.cell] };
  }
  return {
    kind: 'unit',
    name: `${target.type} ${target.index + 1}`,
    digit: target.digit,
    cells: getUnitCells(target),
  };
}

function getUnitCells(target: UnitTargetFile): Cell[] {
  const cells: Cell[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (isInUnit([r, c], target)) {
        cells.push([r, c]);
      }
    }
  }
  return cells;
}

function isInUnit([r, c]: Cell, target: UnitTargetFile): boolean {
  switch (target.type) {
    case 'row':
      return r === target.index;
    case 'column':
      return c === target.index;
    case 'box':
      return getBoxIndex([r, c]) === target.index;
  }
}

function getBoxIndex([r, c]: Cell): number {
  return Math.floor(r / 3) * 3 + Math.floor(c / 3);
}

/** The hypothesis, the steps, then the red zone left empty. */
function toSolution(move: MoveFile, redZone: RedZone): Frame[] {
  const { hypothesis, steps } = move;
  const frames: Frame[] = [
    {
      kind: 'hypothesis',
      placement: [...hypothesis.cell, hypothesis.digit],
      eliminations: hypothesis.strikes,
    },
  ];
  for (const step of steps) {
    frames.push({
      kind: 'forced',
      placement: [...step.cell, step.digit],
      eliminations: step.strikes,
      causeStepNumber: step.cause,
    });
  }
  frames.push({ kind: 'contradiction', cells: redZone.cells });
  return frames;
}
