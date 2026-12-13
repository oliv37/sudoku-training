/** The exercise file as exported by the user's tool: docs/spec/data-format.md. */
import { Cell, CellDigit } from '../../grid/grid-model';

export interface ExerciseFile {
  /** "YYYY-MM-DD". */
  date: string;
  /** 1, 2…: a puzzle can have several series of exercises. */
  series: number;
  /** The starting grid: 81 digits, row by row, "0" = empty cell. */
  grid: string;
  /** In solving order. */
  exercises: QuestionFile[];
}

export interface QuestionFile {
  /** The grid at this move, same format as `grid`. */
  values: string;
  /** The only candidates to draw. */
  candidates: CellDigit[];
  underlined: CellDigit[];
  /** Candidates eliminated by the previous moves. */
  eliminated: CellDigit[];
  target: TargetFile;
  /** The start cell and the right answer. */
  hypothesis: HypothesisFile;
  steps: StepFile[];
  /** Each one empties the same red zone (`target`). */
  otherAnswers: AnswerFile[];
  /** Not shown by the app. */
  hint: string | null;
}

/** The red zone: a unit where `digit` has no place left, or a cell left without candidates. */
export type TargetFile = UnitTargetFile | CellTargetFile;

export interface UnitTargetFile {
  type: 'row' | 'column' | 'box';
  /** 0..8; boxes numbered left to right, then top to bottom. */
  index: number;
  digit: number;
}

export interface CellTargetFile {
  type: 'cell';
  cell: Cell;
}

/** An answer and its chain. */
export interface AnswerFile {
  hypothesis: HypothesisFile;
  steps: StepFile[];
}

export interface HypothesisFile {
  cell: Cell;
  digit: number;
  strikes: CellDigit[];
}

/** A forced placement. */
export interface StepFile {
  cell: Cell;
  digit: number;
  strikes: CellDigit[];
  /** 0 = the hypothesis, k = step k (counted from 1). */
  cause: number;
}
