import { Signal, effect, untracked } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { Frame } from '../exercise-solution/exercise-solution-model';
import { getLastStepNumber } from '../exercise-solution/exercise-solution-utils';
import { SolutionAnimationState } from './with-solution-animation-model';
import { SolutionSteps } from './with-solution-steps-model';

const STEP_DELAY_MS = 600;

const initialState: SolutionAnimationState = { animating: false };

/** Draws the solution step by step whenever it changes (answer, reset, other question). */
export function withSolutionAnimation() {
  return signalStoreFeature(
    {
      state: type<{ currentStepNumber: number | null }>(),
      props: type<{
        solution: Signal<Frame[] | null>;
        solutionSteps: Signal<SolutionSteps | null>;
      }>(),
    },

    withState(initialState),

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
        /** From step 1 again; ignored while the animation runs. */
        replaySteps(): void {
          const solution = store.solution();
          if (solution === null || !store.solutionSteps()?.canReplaySteps || store.animating()) {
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
            // Answer reset or other question before the end: stop the steps still to come.
            store._stopAnimation();
            if (solution === null) {
              return;
            }
            // Nothing to animate with one step or none: the animation starts at step 1.
            if (getLastStepNumber(solution) <= 1 || prefersReducedMotion()) {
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
