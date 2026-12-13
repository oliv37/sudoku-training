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
  /** Why the candidate must be eliminated: "If RxCy is d, there is no d' left in <unit> (e.g. column 5)." */
  explanation: ExplanationPart[];
}

export interface AnswerSummary {
  /** Null until an accepted digit is clicked. */
  foundDigit: number | null;
  wrongDigits: number[];
}
