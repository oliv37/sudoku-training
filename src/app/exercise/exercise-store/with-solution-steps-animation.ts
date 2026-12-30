import { Signal, effect, untracked } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withHooks,
  withMethods,
  withProps,
} from '@ngrx/signals';
import { Frame } from '../exercise-solution/exercise-solution-model';
import { getLastStepNumber } from '../exercise-solution/exercise-solution-utils';
import { SolutionSteps } from './with-solution-steps-model';

const STEP_DELAY_MS = 600;

/** Draws the solution step by step whenever it changes (shown, hidden again, other move). */
export function withSolutionStepsAnimation() {
  return signalStoreFeature(
    {
      state: type<{ currentStepNumber: number | null; animating: boolean }>(),
      props: type<{
        solution: Signal<Frame[] | null>;
        solutionSteps: Signal<SolutionSteps | null>;
      }>(),
    },

    withProps(() => ({
      /** Read once: a change of the system setting applies at the next page load. */
      canAnimateSteps: !prefersReducedMotion(),
    })),

    withMethods((store) => {
      // The timer of the animation running, if any.
      let animationTimer: ReturnType<typeof setInterval> | null = null;

      function stopAnimation(): void {
        if (animationTimer === null) {
          return;
        }
        clearInterval(animationTimer);
        animationTimer = null;
        patchState(store, { animating: false });
      }

      /** Starts with step 1, not the hypothesis alone; stops by itself after the last step. */
      function startAnimation(frames: Frame[]): void {
        stopAnimation();
        const lastStepNumber = getLastStepNumber(frames);
        let stepNumber = 1;
        patchState(store, { currentStepNumber: stepNumber, animating: true });
        animationTimer = setInterval(() => {
          stepNumber++;
          patchState(store, { currentStepNumber: stepNumber });
          if (stepNumber >= lastStepNumber) {
            stopAnimation();
          }
        }, STEP_DELAY_MS);
      }

      return {
        /** From step 1 again; ignored while the animation runs and without animation. */
        replaySteps(): void {
          const solution = store.solution();
          if (
            solution === null ||
            !store.canAnimateSteps ||
            !store.solutionSteps()?.canReplaySteps
          ) {
            return;
          }
          startAnimation(solution);
        },

        // Only the hooks below call them.
        _showWholeSolution(frames: Frame[]): void {
          patchState(store, { currentStepNumber: getLastStepNumber(frames) });
        },

        _startAnimation: startAnimation,
        _stopAnimation: stopAnimation,
      };
    }),

    withHooks((store) => ({
      onInit(): void {
        effect(() => {
          const solution = store.solution();
          untracked(() => {
            // Solution hidden again or other move before the end: stop the steps still to come.
            store._stopAnimation();
            if (solution === null) {
              return;
            }
            // Nothing to animate with one step or none: the animation starts at step 1.
            if (getLastStepNumber(solution) <= 1 || !store.canAnimateSteps) {
              store._showWholeSolution(solution);
              return;
            }
            store._startAnimation(solution);
          });
        });
      },

      onDestroy(): void {
        store._stopAnimation();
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
