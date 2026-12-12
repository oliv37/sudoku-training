import { CandidateCircle, CandidateFrame, CandidateStrike, CellDigit } from '../../grid/grid-model';

export interface CandidateMarks {
  strike?: CandidateStrike;
  circle?: CandidateCircle;
  frame?: CandidateFrame;
}

export interface MarkedCandidate {
  candidate: CellDigit;
  marks: CandidateMarks;
}
