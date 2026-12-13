import { Signal, computed, effect, untracked } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { ShownSolution, Frame } from '../exercise-solution/exercise-solution-model';
import { getLastStepNumber, getStepColor } from '../exercise-solution/exercise-solution-utils';
import { SolutionStepNav, SolutionStepsState } from './with-solution-steps-model';

const STEP_DELAY_MS = 600;

const initialState: SolutionStepsState = {
  shownStepNumber: null,
  animating: false,
};

/** An animation draws the solution step by step; then the user goes back and forth one step at a time. */
export function withSolutionSteps() {
  return signalStoreFeature(
    { props: type<{ solution: Signal<Frame[] | null> }>() },

    withState(initialState),

    withComputed(({ solution, shownStepNumber, animating }) => ({
      /** Null = nothing drawn. */
      shownSolution: computed((): ShownSolution | null => {
        const frames = solution();
        const stepNumber = shownStepNumber();
        if (frames === null || stepNumber === null) {
          return null;
        }
        return { frames, shownStepNumber: stepNumber };
      }),

      /** Null without a solution or without any forced step. */
      solutionStepNav: computed((): SolutionStepNav | null => {
        const frames = solution();
        const stepNumber = shownStepNumber();
        if (frames === null || stepNumber === null) {
          return null;
        }
        const stepCount = getLastStepNumber(frames);
        if (stepCount === 0) {
          return null;
        }
        const isAnimating = animating();
        return {
          shownStepNumber: stepNumber,
          color: getStepColor(frames, stepNumber),
          stepCount,
          hasPrevious: !isAnimating && stepNumber > 1,
          hasNext: !isAnimating && stepNumber < stepCount,
        };
      }),
    })),

    withMethods((store) => ({
      /** Ignored while the animation runs and on the first step. */
      showPreviousStep(): void {
        if (!store.solutionStepNav()?.hasPrevious) {
          return;
        }
        patchState(store, (state) => ({ shownStepNumber: (state.shownStepNumber ?? 1) - 1 }));
      },

      /** Ignored while the animation runs and on the last step. */
      showNextStep(): void {
        if (!store.solutionStepNav()?.hasNext) {
          return;
        }
        patchState(store, (state) => ({ shownStepNumber: (state.shownStepNumber ?? 0) + 1 }));
      },

      // Private to the store (leading `_`): only the hook below calls them.
      _hideSolution(): void {
        patchState(store, { shownStepNumber: null, animating: false });
      },

      _showWholeSolution(frames: Frame[]): void {
        patchState(store, { shownStepNumber: getLastStepNumber(frames), animating: false });
      },

      /** Starts with step 1, not the hypothesis alone; the timer stops itself after the last step. */
      _startAnimation(frames: Frame[]): ReturnType<typeof setInterval> {
        patchState(store, { shownStepNumber: 1, animating: true });
        const lastStepNumber = getLastStepNumber(frames);
        const timer = setInterval(() => {
          const stepNumber = (store.shownStepNumber() ?? 0) + 1;
          patchState(store, { shownStepNumber: stepNumber });
          if (stepNumber >= lastStepNumber) {
            clearInterval(timer);
            patchState(store, { animating: false });
          }
        }, STEP_DELAY_MS);
        return timer;
      },
    })),

    withHooks((store) => ({
      onInit(): void {
        // Restarts or stops whenever the solution changes (answer, reset, other question).
        effect((onCleanup) => {
          const frames = store.solution();
          untracked(() => {
            if (frames === null) {
              store._hideSolution();
              return;
            }
            // Nothing to animate with one step or none: the animation starts at step 1.
            if (getLastStepNumber(frames) <= 1 || prefersReducedMotion()) {
              store._showWholeSolution(frames);
              return;
            }
            const timer = store._startAnimation(frames);
            // Answer reset or other question before the end: stop the steps still to come.
            onCleanup(() => clearInterval(timer));
          });
        });
      },
    })),
  );
}

/** The user asked the system to reduce animations: show every step at once. */
function prefersReducedMotion(): boolean {
  // `matchMedia` does not exist while prerendering.
  if (typeof matchMedia !== 'function') {
    return false;
  }
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
