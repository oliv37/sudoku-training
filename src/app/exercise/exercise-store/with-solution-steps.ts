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
import { getLastStep, getStepColor } from '../exercise-solution/exercise-solution-utils';
import { SolutionStepNav, SolutionStepsState } from './with-solution-steps-model';

const STEP_DELAY_MS = 600;

const initialState: SolutionStepsState = {
  shownStep: null,
  animating: false,
};

/** An animation draws the solution step by step; then the user goes back and forth one step at a time. */
export function withSolutionSteps() {
  return signalStoreFeature(
    { props: type<{ solution: Signal<Frame[] | null> }>() },

    withState(initialState),

    withComputed(({ solution, shownStep, animating }) => ({
      /** Null = nothing drawn. */
      shownSolution: computed((): ShownSolution | null => {
        const frames = solution();
        const step = shownStep();
        if (frames === null || step === null) {
          return null;
        }
        return { frames, shownStep: step };
      }),

      /** Null without a solution or without any forced step. */
      solutionStepNav: computed((): SolutionStepNav | null => {
        const frames = solution();
        const step = shownStep();
        if (frames === null || step === null) {
          return null;
        }
        const stepCount = getLastStep(frames);
        if (stepCount === 0) {
          return null;
        }
        const isAnimating = animating();
        return {
          shownStep: step,
          color: getStepColor(frames, step),
          stepCount,
          hasPrevious: !isAnimating && step > 1,
          hasNext: !isAnimating && step < stepCount,
        };
      }),
    })),

    withMethods((store) => ({
      /** Ignored while the animation runs and on the first step. */
      showPreviousStep(): void {
        if (!store.solutionStepNav()?.hasPrevious) {
          return;
        }
        patchState(store, (state) => ({ shownStep: (state.shownStep ?? 1) - 1 }));
      },

      /** Ignored while the animation runs and on the last step. */
      showNextStep(): void {
        if (!store.solutionStepNav()?.hasNext) {
          return;
        }
        patchState(store, (state) => ({ shownStep: (state.shownStep ?? 0) + 1 }));
      },

      // Private to the store (leading `_`): only the hook below calls them.
      _hideSolution(): void {
        patchState(store, { shownStep: null, animating: false });
      },

      _showWholeSolution(frames: Frame[]): void {
        patchState(store, { shownStep: getLastStep(frames), animating: false });
      },

      /** Starts with step 1, not the hypothesis alone; the timer stops itself after the last step. */
      _startAnimation(frames: Frame[]): ReturnType<typeof setInterval> {
        patchState(store, { shownStep: 1, animating: true });
        const last = getLastStep(frames);
        const timer = setInterval(() => {
          const step = (store.shownStep() ?? 0) + 1;
          patchState(store, { shownStep: step });
          if (step >= last) {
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
            if (getLastStep(frames) <= 1 || prefersReducedMotion()) {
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
