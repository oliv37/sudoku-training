import { Injector, Signal } from '@angular/core';
import { signalStore, withMethods } from '@ngrx/signals';
import { withExerciseFile } from './with-exercise-file';
import { withMove } from './with-move';
import { withSolution } from './with-solution';
import { withSolutionSteps } from './with-solution-steps';
import { withSolutionStepsAnimation } from './with-solution-steps-animation';

interface ExerciseInputs {
  date: Signal<string>;
  seriesNumber: Signal<number>;
  moveNumber: Signal<number>;
}

/** Each feature builds on the previous one. */
export const ExerciseStore = signalStore(
  withExerciseFile(),
  withMove(),
  withSolution(),
  withSolutionSteps(),
  withSolutionStepsAnimation(),

  withMethods((store) => ({
    initExercise(inputs: ExerciseInputs, injector: Injector): void {
      store._loadExercise(inputs.date, inputs.seriesNumber, injector);
      store._setMoveNumber(inputs.moveNumber, { injector });
    },
  })),
);
