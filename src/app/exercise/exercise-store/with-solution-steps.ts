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
import { DisplayedSolution, Frame } from '../exercise-solution/exercise-solution-model';
import { getLastStepNumber, getStepColor } from '../exercise-solution/exercise-solution-utils';
import { SolutionStepNav, SolutionStepsState } from './with-solution-steps-model';

const STEP_DELAY_MS = 600;

const initialState: SolutionStepsState = {
  currentStepNumber: null,
  animating: false,
};

/** An animation draws the solution step by step; then the user goes back and forth one step at a time. */
export function withSolutionSteps() {
  return signalStoreFeature(
    { props: type<{ solution: Signal<Frame[] | null> }>() },

    withState(initialState),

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
      solutionStepNav: computed((): SolutionStepNav | null => {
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
        return {
          currentStepNumber,
          color: getStepColor(solution, currentStepNumber),
          stepCount,
          hasPrevious: !animating && currentStepNumber > 1,
          hasNext: !animating && currentStepNumber < stepCount,
          canReplay: !animating && stepCount > 1,
        };
      }),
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
      }

      /** Starts with step 1, not the hypothesis alone; stops by itself after the last step. */
      function startAnimation(frames: Frame[]): void {
        stopAnimation();
        patchState(store, { currentStepNumber: 1, animating: true });
        const lastStepNumber = getLastStepNumber(frames);
        animationTimer = setInterval(() => {
          const stepNumber = (store.currentStepNumber() ?? 0) + 1;
          patchState(store, { currentStepNumber: stepNumber });
          if (stepNumber >= lastStepNumber) {
            stopAnimation();
            patchState(store, { animating: false });
          }
        }, STEP_DELAY_MS);
      }

      return {
        /** Ignored while the animation runs and on the first step. */
        showPreviousStep(): void {
          if (!store.solutionStepNav()?.hasPrevious) {
            return;
          }
          patchState(store, (state) => ({ currentStepNumber: (state.currentStepNumber ?? 1) - 1 }));
        },

        /** Ignored while the animation runs and on the last step. */
        showNextStep(): void {
          if (!store.solutionStepNav()?.hasNext) {
            return;
          }
          patchState(store, (state) => ({ currentStepNumber: (state.currentStepNumber ?? 0) + 1 }));
        },

        /** From step 1 again; ignored while the animation runs. */
        replaySteps(): void {
          const solution = store.solution();
          if (solution === null || !store.solutionStepNav()?.canReplay) {
            return;
          }
          startAnimation(solution);
        },

        // Only the hooks below call them.
        _hideSolution(): void {
          patchState(store, { currentStepNumber: null, animating: false });
        },

        _showWholeSolution(frames: Frame[]): void {
          patchState(store, { currentStepNumber: getLastStepNumber(frames), animating: false });
        },

        _startAnimation: startAnimation,
        _stopAnimation: stopAnimation,
      };
    }),

    withHooks((store) => ({
      onInit(): void {
        // Restarts or stops whenever the solution changes (answer, reset, other question).
        effect(() => {
          const solution = store.solution();
          untracked(() => {
            // Answer reset or other question before the end: stop the steps still to come.
            store._stopAnimation();
            if (solution === null) {
              store._hideSolution();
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
