import { Signal, computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
  withState,
} from '@ngrx/signals';
import { DisplayedSolution, Frame } from '../exercise-solution/exercise-solution-model';
import { getLastStepNumber, getStepColors } from '../exercise-solution/exercise-solution-utils';
import { SolutionSteps } from './with-solution-steps-model';

const initialState = {
  // Set by the animation: the step buttons wait while the steps appear one after the other.
  animating: false,
};

/** The user goes back and forth one step at a time, once the animation is over. */
export function withSolutionSteps() {
  return signalStoreFeature(
    { props: type<{ solution: Signal<Frame[] | null> }>() },

    withState(initialState),

    withLinkedState((store) => ({
      /** Last step drawn on the grid (0 = hypothesis only); null = nothing drawn, back to it for every new solution. */
      currentStepNumber: linkedSignal<Frame[] | null, number | null>({
        source: store.solution,
        computation: () => null,
      }),
    })),

    withComputed((store) => ({
      /** Null = nothing drawn. */
      displayedSolution: computed((): DisplayedSolution | null => {
        const solution = store.solution();
        const currentStepNumber = store.currentStepNumber();
        if (solution === null || currentStepNumber === null) {
          return null;
        }
        return { frames: solution, currentStepNumber };
      }),

      /** Null without a solution or without any forced step. */
      solutionSteps: computed((): SolutionSteps | null => {
        const solution = store.solution();
        const currentStepNumber = store.currentStepNumber();
        if (solution === null || currentStepNumber === null) {
          return null;
        }
        const stepCount = getLastStepNumber(solution);
        if (stepCount === 0) {
          return null;
        }
        const animating = store.animating();
        const stepColors = getStepColors(solution);
        return {
          currentStepNumber,
          currentStepColor: stepColors[currentStepNumber - 1],
          stepColors,
          stepCount,
          hasPreviousStep: !animating && currentStepNumber > 1,
          hasNextStep: !animating && currentStepNumber < stepCount,
          canReplaySteps: !animating && stepCount > 1,
        };
      }),
    })),

    withMethods((store) => ({
      /** Ignored while the animation runs and on the first step. */
      showPreviousStep(): void {
        const solutionSteps = store.solutionSteps();
        if (solutionSteps === null || !solutionSteps.hasPreviousStep) {
          return;
        }
        patchState(store, { currentStepNumber: solutionSteps.currentStepNumber - 1 });
      },

      /** Ignored while the animation runs and on the last step. */
      showNextStep(): void {
        const solutionSteps = store.solutionSteps();
        if (solutionSteps === null || !solutionSteps.hasNextStep) {
          return;
        }
        patchState(store, { currentStepNumber: solutionSteps.currentStepNumber + 1 });
      },
    })),
  );
}
