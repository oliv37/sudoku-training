/** Where the user is in the steps of the displayed solution. */
export interface SolutionSteps {
  currentStepNumber: number;
  /** Step 1 at index 0: the color of each step's branch. */
  stepColors: string[];
  stepCount: number;
  hasPreviousStep: boolean;
  hasNextStep: boolean;
  canReplaySteps: boolean;
}
