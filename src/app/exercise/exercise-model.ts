import { Cell, CellDigit } from '../grid/grid-model';
import { Frame } from './exercise-solution/exercise-solution-model';

export interface ExerciseContent {
  /** "YYYY-MM-DD". */
  date: string;
  /** In solving order. */
  moves: Move[];
}

export interface Move {
  /** 81 digits of the grid, row by row (index r × 9 + c), 0 = empty cell. */
  digits: number[];
  /** Row by row (index r × 9 + c): true for a digit placed since the starting grid. */
  placed: boolean[];
  /** Candidates of the 81 cells, row by row (index r × 9 + c); none for a filled cell. */
  candidates: number[][];
  /** Candidates with only 2 places left in a row, column or box. */
  underlined: CellDigit[];
  /** Candidates eliminated earlier in the solve: drawn small and grey, struck in red. */
  eliminated: CellDigit[];
  /** Row by row (index r × 9 + c): true when no digit other than the drawn candidates is possible. */
  allCandidatesDrawn: boolean[];
  startCell: Cell;
  redZone: RedZone;
  /** The candidate of the start cell to eliminate. */
  eliminatedDigit: number;
  /** The chain of deductions of the eliminated digit. */
  solution: Frame[];
  /** Number of steps of the chain, shown with the move. */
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
