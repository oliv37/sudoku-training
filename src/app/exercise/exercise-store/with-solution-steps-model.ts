export interface SolutionStepsState {
  /** Last step drawn on the grid (0 = hypothesis only); null = no solution shown. */
  shownStep: number | null;
  /** The step buttons are not clickable while the steps appear one after the other. */
  animating: boolean;
}

export interface ExerciseSolutionStep {
  step: number;
  /** Its branch color, as on the grid. */
  color: string;
  /** Already drawn on the grid. */
  reached: boolean;
  /** Last step drawn once the animation is over (the one the user picked). */
  selected: boolean;
}
