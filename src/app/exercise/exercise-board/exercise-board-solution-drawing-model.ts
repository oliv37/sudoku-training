/** Types used while building the solution part of the board drawing (exercise-board-solution-drawing.ts). */
import { CandidateCircle, CandidateFrame, CandidateStrike, CellDigit } from '../../grid/grid-model';

/** The marks the solution puts on a candidate. */
export interface CandidateMarks {
  struck?: CandidateStrike;
  circled?: CandidateCircle;
  framed?: CandidateFrame;
}

/** A candidate marked by the solution, with its marks. */
export interface MarkedCandidate {
  candidate: CellDigit;
  marks: CandidateMarks;
}
