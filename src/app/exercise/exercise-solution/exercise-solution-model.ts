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
  /** The step whose placement forces this one; 0 = the hypothesis. */
  causeStepNumber: number;
}

/** Last frame: the contradiction, the cells left without candidates. */
export interface ContradictionFrame {
  kind: 'contradiction';
  cells: Cell[];
}

export type Frame = HypothesisFrame | ForcedFrame | ContradictionFrame;

export interface DisplayedSolution {
  frames: Frame[];
  /** The last step drawn; 0 = hypothesis only. */
  currentStepNumber: number;
}
