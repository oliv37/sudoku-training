export type CandidateState =
  | 'idle' // can still be chosen
  | 'correct' // clicked and accepted
  | 'wrong' // clicked and not accepted
  | 'inactive'; // any other candidate once found

/** A candidate of the start cell, as its button shows it. */
export interface CandidateWithState {
  digit: number;
  state: CandidateState;
}

/** A candidate of the start cell, as the user answered it. */
export interface Candidate {
  digit: number;
  /** Clicked by the user. */
  selected: boolean;
  /** The expected answer or one of the other accepted answers. */
  correct: boolean;
}
