/**
 * State of a candidate button:
 * - idle: not answered yet
 * - found: clicked and accepted
 * - wrong: clicked and not accepted
 * - answer: the expected answer, shown after a wrong click
 * - inactive: any other candidate once answered
 */
export type CandidateState = 'idle' | 'found' | 'wrong' | 'answer' | 'inactive';

/** One candidate of the start cell, as a button the user can click. */
export interface ExerciseCandidate {
  digit: number;
  state: CandidateState;
}

/** What the user sees once they answered. */
export interface ExerciseAnswerResult {
  found: boolean;
  /** Why the candidate must be eliminated, e.g. "…, so R3C4 ≠ 7". */
  explanation: string;
  /** What should have caught the user's eye; only after a wrong answer. */
  missedClue: string | null;
}

/** What the user answered, as needed to color each candidate button. */
export interface AnswerSummary {
  /** Candidate chosen by the user; null before answering. */
  chosenDigit: number | null;
  /** Whether the chosen candidate is accepted. */
  found: boolean;
  /** The expected answer (`question.expectedAnswer`). */
  expectedDigit: number;
}
