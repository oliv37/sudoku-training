import { Signal, computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
} from '@ngrx/signals';
import { DisplayedSolution, Frame } from '../exercise-solution/exercise-solution-model';
import { getLastStepNumber, getStepColor } from '../exercise-solution/exercise-solution-utils';
import { SolutionSteps } from './with-solution-steps-model';

/** The user goes back and forth one step at a time. */
export function withSolutionSteps() {
  return signalStoreFeature(
    { props: type<{ solution: Signal<Frame[] | null> }>() },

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
        return {
          currentStepNumber,
          currentStepColor: getStepColor(solution, currentStepNumber),
          stepCount,
          hasPreviousStep: currentStepNumber > 1,
          hasNextStep: currentStepNumber < stepCount,
          canReplaySteps: stepCount > 1,
        };
      }),
    })),

    withMethods((store) => ({
      /** Ignored on the first step. */
      showPreviousStep(): void {
        const solutionSteps = store.solutionSteps();
        if (solutionSteps === null || !solutionSteps.hasPreviousStep) {
          return;
        }
        patchState(store, { currentStepNumber: solutionSteps.currentStepNumber - 1 });
      },

      /** Ignored on the last step. */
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
