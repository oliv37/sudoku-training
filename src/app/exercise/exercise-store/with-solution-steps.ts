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
          canReplay: !isAnimating && stepCount > 1,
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
        patchState(store, { shownStepNumber: 1, animating: true });
        const lastStepNumber = getLastStepNumber(frames);
        animationTimer = setInterval(() => {
          const stepNumber = (store.shownStepNumber() ?? 0) + 1;
          patchState(store, { shownStepNumber: stepNumber });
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
          patchState(store, (state) => ({ shownStepNumber: (state.shownStepNumber ?? 1) - 1 }));
        },

        /** Ignored while the animation runs and on the last step. */
        showNextStep(): void {
          if (!store.solutionStepNav()?.hasNext) {
            return;
          }
          patchState(store, (state) => ({ shownStepNumber: (state.shownStepNumber ?? 0) + 1 }));
        },

        /** From step 1 again; ignored while the animation runs. */
        replaySteps(): void {
          const frames = store.solution();
          if (frames === null || !store.solutionStepNav()?.canReplay) {
            return;
          }
          startAnimation(frames);
        },

        // Private to the store (leading `_`): only the hooks below call them.
        _hideSolution(): void {
          patchState(store, { shownStepNumber: null, animating: false });
        },

        _showWholeSolution(frames: Frame[]): void {
          patchState(store, { shownStepNumber: getLastStepNumber(frames), animating: false });
        },

        _startAnimation: startAnimation,
        _stopAnimation: stopAnimation,
      };
    }),

    withHooks((store) => ({
      onInit(): void {
        // Restarts or stops whenever the solution changes (answer, reset, other question).
        effect(() => {
          const frames = store.solution();
          untracked(() => {
            // Answer reset or other question before the end: stop the steps still to come.
            store._stopAnimation();
            if (frames === null) {
              store._hideSolution();
              return;
            }
            // Nothing to animate with one step or none: the animation starts at step 1.
            if (getLastStepNumber(frames) <= 1 || prefersReducedMotion()) {
              store._showWholeSolution(frames);
              return;
            }
            store._startAnimation(frames);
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
