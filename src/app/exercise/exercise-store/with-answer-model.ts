import { ExplanationPart } from '../exercise-explanation/exercise-explanation-model';

export type CandidateState =
  | 'idle' // can still be chosen
  | 'found' // clicked and accepted
  | 'wrong' // clicked and not accepted
  | 'inactive'; // any other candidate once found

/** A candidate of the start cell. */
export interface ExerciseCandidate {
  digit: number;
  state: CandidateState;
}

export interface ExerciseAnswerResult {
  /** Why the candidate must be eliminated: "If R1C6 is 8, there is no 6 left in column 5." */
  explanation: ExplanationPart[];
}

export interface AnswerSummary {
  /** Null until an accepted digit is clicked. */
  foundDigit: number | null;
  wrongDigits: number[];
}
