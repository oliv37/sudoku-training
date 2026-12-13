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
  /** Why the candidate must be eliminated, e.g. "…, so R3C4 ≠ 7". */
  explanation: string;
}

export interface AnswerSummary {
  /** Null until an accepted digit is clicked. */
  foundDigit: number | null;
  wrongDigits: number[];
}
