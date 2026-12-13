import { Cell, CellDigit } from '../grid/grid-model';
import { Frame } from './exercise-solution/exercise-solution-model';

export interface ExerciseContent {
  /** "YYYY-MM-DD". */
  date: string;
  /** In solving order. */
  questions: Question[];
}

export interface Question {
  /** 81 placed digits, row by row (index r × 9 + c), 0 = empty cell. */
  digits: number[];
  /** Candidates of the 81 cells, row by row (index r × 9 + c); none for a filled cell. */
  candidates: number[][];
  /** Candidates with only 2 places left in a row, column or box. */
  underlined: CellDigit[];
  /** Candidates eliminated earlier in the solve: drawn small and grey, struck in red. */
  eliminated: CellDigit[];
  startCell: Cell;
  redZone: RedZone;
  /** The candidate of the start cell to eliminate. */
  expectedAnswer: number;
  /** Other candidates also accepted, each with its own solution. */
  otherAnswers: OtherAnswer[];
  /** The chain of deductions of the expected answer. */
  solution: Frame[];
  /** Number of steps of the chain, shown with the question. */
  stepCount: number;
}

export interface OtherAnswer {
  answer: number;
  solution: Frame[];
  stepCount: number;
}

/** The red zone: a unit or a single cell that must lose its candidates. */
export interface RedZone {
  kind: 'unit' | 'cell';
  /** "row N", "column N", "box N" or "RxCy". */
  name: string;
  /** The digit that disappears from a unit; null for a cell (all its candidates disappear). */
  digit: number | null;
  cells: Cell[];
}
