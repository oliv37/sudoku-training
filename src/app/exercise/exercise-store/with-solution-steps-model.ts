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
