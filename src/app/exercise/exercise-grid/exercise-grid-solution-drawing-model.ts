/** Types used while building the solution part of the grid drawing (exercise-grid-solution-drawing-utils.ts). */
import { CandidateCircle, CandidateFrame, CandidateStrike, CellDigit } from '../../grid/grid-model';

/** The marks the solution puts on a candidate. */
export interface CandidateMarks {
  strike?: CandidateStrike;
  circle?: CandidateCircle;
  frame?: CandidateFrame;
}

/** A candidate marked by the solution, with its marks. */
export interface MarkedCandidate {
  candidate: CellDigit;
  marks: CandidateMarks;
}
