import { Cell, CellDigit } from '../../grid/grid-model';

/** Frame 0: the hypothesis, a candidate supposed placed. */
export interface HypothesisFrame {
  kind: 'hypothesis';
  placement: CellDigit;
  eliminations: CellDigit[];
}

/** Frames 1..n: forced placements, the steps of the chain. */
export interface ForcedFrame {
  kind: 'forced';
  placement: CellDigit;
  eliminations: CellDigit[];
  /** Index of the frame whose placement forces this one. */
  causeStep: number;
  reason: ForcedReason;
}

/** Why a placement is forced: the only candidate of its cell, or the only place of its digit in a unit. */
export type ForcedReason = { kind: 'naked-single' } | { kind: 'hidden-single'; unit: Unit };

export interface Unit {
  kind: 'row' | 'column' | 'box';
  /** 0..8; boxes numbered row by row. */
  index: number;
}

/** Last frame: the contradiction, the cells left without candidates. */
export interface ContradictionFrame {
  kind: 'contradiction';
  cells: Cell[];
}

export type Frame = HypothesisFrame | ForcedFrame | ContradictionFrame;

export interface ShownSolution {
  frames: Frame[];
  /** Frame index drawn up to; 0 = hypothesis only. */
  shownStep: number;
}
