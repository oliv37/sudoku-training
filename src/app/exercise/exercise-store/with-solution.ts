import { Signal, computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
} from '@ngrx/signals';
import { getExplanationParts } from '../exercise-explanation/exercise-explanation-utils';
import { Frame } from '../exercise-solution/exercise-solution-model';
import { Question } from '../exercise-model';
import { ExplanationPart } from '../exercise-explanation/exercise-explanation-model';

/** The solution of the expected digit, null until it is made visible. */
export function withSolution() {
  return signalStoreFeature(
    { props: type<{ question: Signal<Question | null> }>() },

    withLinkedState((store) => ({
      /** Hidden again for every new question. */
      isSolutionVisible: linkedSignal<Question | null, boolean>({
        source: store.question,
        computation: () => false,
      }),
    })),

    withComputed((store) => ({
      solution: computed((): Frame[] | null => {
        const question = store.question();
        if (question === null || !store.isSolutionVisible()) {
          return null;
        }
        return question.solution;
      }),

      /** Why the candidate must be eliminated: "If RxCy is d, there is no d' left in <unit> (e.g. column 5)." */
      solutionExplanation: computed((): ExplanationPart[] | null => {
        const question = store.question();
        if (question === null || !store.isSolutionVisible()) {
          return null;
        }
        return getExplanationParts(question, question.expectedDigit);
      }),
    })),

    withMethods((store) => ({
      showSolution(): void {
        patchState(store, { isSolutionVisible: true });
      },

      hideSolution(): void {
        patchState(store, { isSolutionVisible: false });
      },
    })),
  );
}
