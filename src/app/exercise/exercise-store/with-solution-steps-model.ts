export interface SolutionStepsState {
  /** Last step drawn on the grid (0 = hypothesis only); null = no solution shown. */
  shownStep: number | null;
  /** True while the steps appear one after the other (step buttons not clickable yet). */
  animating: boolean;
}

/** One numbered step of the solution, as a button that shows the diagram up to that step. */
export interface ExerciseSolutionStep {
  step: number;
  /** Color of the step's branch, the same as on the grid. */
  color: string;
  /** Already drawn on the grid. */
  reached: boolean;
  /** Last step drawn once the animation is over (the one the user picked). */
  selected: boolean;
}
