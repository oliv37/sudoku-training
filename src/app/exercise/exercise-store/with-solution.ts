import { Signal, computed } from '@angular/core';
import { signalStoreFeature, type, withComputed } from '@ngrx/signals';
import { getExplanationParts } from '../exercise-explanation/exercise-explanation-utils';
import { findSolution } from '../exercise-solution/exercise-solution-utils';
import { Frame } from '../exercise-solution/exercise-solution-model';
import { Question } from '../exercise-model';
import { ExplanationPart } from '../exercise-explanation/exercise-explanation-model';
import { Candidate } from './with-answer-model';

/** The solution of the accepted answer, null until it is found. */
export function withSolution() {
  return signalStoreFeature(
    {
      props: type<{
        question: Signal<Question | null>;
        selectedCorrectCandidate: Signal<Candidate | null>;
      }>(),
    },

    withComputed((store) => ({
      solution: computed((): Frame[] | null => {
        const question = store.question();
        const candidate = store.selectedCorrectCandidate();
        if (question === null || candidate === null) {
          return null;
        }
        return findSolution(question, candidate.digit);
      }),

      /** Why the candidate must be eliminated: "If RxCy is d, there is no d' left in <unit> (e.g. column 5)." */
      solutionExplanation: computed((): ExplanationPart[] | null => {
        const question = store.question();
        const candidate = store.selectedCorrectCandidate();
        if (question === null || candidate === null) {
          return null;
        }
        return getExplanationParts(question, candidate.digit);
      }),
    })),
  );
}
