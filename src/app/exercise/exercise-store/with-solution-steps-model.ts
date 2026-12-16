export interface SolutionStepsState {
  /** Last step drawn on the grid (0 = hypothesis only); null = no solution shown. */
  currentStepNumber: number | null;
  /** The previous / next step buttons wait while the steps appear one after the other. */
  animating: boolean;
}

/** "‹ Step x of N ›" under the explanation. */
export interface SolutionStepNav {
  currentStepNumber: number;
  /** The color of its branch, like its badge on the grid. */
  color: string;
  stepCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  canReplay: boolean;
}
