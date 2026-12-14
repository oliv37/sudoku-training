import { Cell, CellDigit } from '../../grid/grid-model';
import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { Puzzle } from '../../puzzle/puzzle-model';
import { ExerciseContent, Question, OtherAnswer, RedZone } from '../exercise-model';
import { Frame } from '../exercise-solution/exercise-solution-model';
import {
  AnswerFile,
  ExerciseFile,
  QuestionFile,
  TargetFile,
  UnitTargetFile,
} from './exercise-file-model';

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
  return {
    date: file.date,
    questions: file.exercises.map(toQuestion),
  };
}

function toQuestion(question: QuestionFile): Question {
  const redZone = toRedZone(question.target);
  return {
    digits: toDigits(question.values),
    candidates: toCandidatesByCell(question.candidates),
    underlined: question.underlined,
    eliminated: question.eliminated,
    startCell: question.hypothesis.cell,
    redZone,
    expectedDigit: question.hypothesis.digit,
    otherAnswers: question.otherAnswers.map((answer) => toOtherAnswer(answer, redZone)),
    solution: toSolution(question, redZone),
    stepCount: question.steps.length,
  };
}

function toDigits(values: string): number[] {
  return [...values].map(Number);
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

function toOtherAnswer(answer: AnswerFile, redZone: RedZone): OtherAnswer {
  return {
    digit: answer.hypothesis.digit,
    solution: toSolution(answer, redZone),
    stepCount: answer.steps.length,
  };
}

/** The hypothesis, the steps, then the red zone left empty. */
function toSolution(answer: AnswerFile, redZone: RedZone): Frame[] {
  const { hypothesis, steps } = answer;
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
