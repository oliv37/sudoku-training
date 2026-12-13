export interface SolutionStepsState {
  /** Last step drawn on the grid (0 = hypothesis only); null = no solution shown. */
  shownStep: number | null;
  /** The previous / next step buttons wait while the steps appear one after the other. */
  animating: boolean;
}

/** "‹ Step x of N ›" under the explanation. */
export interface SolutionStepNav {
  /** 1..stepCount once the animation is over. */
  shownStep: number;
  /** Of the badge of the shown step, as on the grid: the color of its branch. */
  color: string;
  stepCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
