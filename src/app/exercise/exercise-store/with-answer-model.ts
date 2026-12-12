export type CandidateState =
  | 'idle' // not answered yet
  | 'found' // clicked and accepted
  | 'wrong' // clicked and not accepted
  | 'answer' // the expected answer, shown after a wrong click
  | 'inactive'; // any other candidate once answered

/** A candidate of the start cell. */
export interface ExerciseCandidate {
  digit: number;
  state: CandidateState;
}

export interface ExerciseAnswerResult {
  found: boolean;
  /** Why the candidate must be eliminated, e.g. "…, so R3C4 ≠ 7". */
  explanation: string;
  /** Only after a wrong answer. */
  missedClue: string | null;
}

export interface AnswerSummary {
  /** Null before answering. */
  chosenDigit: number | null;
  /** Whether the chosen digit is accepted. */
  found: boolean;
  expectedDigit: number;
}
