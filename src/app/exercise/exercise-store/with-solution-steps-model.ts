export interface SolutionStepsState {
  /** Last step drawn on the grid (0 = hypothesis only); null = no solution shown. */
  currentStepNumber: number | null;
  /** The previous / next step buttons wait while the steps appear one after the other. */
  animating: boolean;
}

/** Where the user is in the steps of the displayed solution. */
export interface SolutionSteps {
  currentStepNumber: number;
  /** The color of its branch, like its badge on the grid. */
  currentStepColor: string;
  stepCount: number;
  hasPreviousStep: boolean;
  hasNextStep: boolean;
  canReplaySteps: boolean;
}
