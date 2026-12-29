export interface SolutionStepsState {
  /** Set by the animation: the step buttons wait while the steps appear one after the other. */
  animating: boolean;
}

/** Where the user is in the steps of the displayed solution. */
export interface SolutionSteps {
  currentStepNumber: number;
  /** The color of its branch, like its badge on the grid. */
  currentStepColor: string;
  /** Step 1 at index 0: the color of each step's branch. */
  stepColors: string[];
  stepCount: number;
  hasPreviousStep: boolean;
  hasNextStep: boolean;
  canReplaySteps: boolean;
}
