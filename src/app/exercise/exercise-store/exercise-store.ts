import { Injector } from '@angular/core';
import { signalStore, withMethods } from '@ngrx/signals';
import { withAnswer } from './with-answer';
import { withExerciseFile } from './with-exercise-file';
import { withQuestion } from './with-question';
import { withSolution } from './with-solution';
import { withSolutionSteps } from './with-solution-steps';
import { withSolutionStepsAnimation } from './with-solution-steps-animation';
import { ExerciseInputs } from './exercise-store-model';

/** Each feature builds on the previous one. */
export const ExerciseStore = signalStore(
  withExerciseFile(),
  withQuestion(),
  withAnswer(),
  withSolution(),
  withSolutionSteps(),
  withSolutionStepsAnimation(),

  withMethods((store) => ({
    initExercise(inputs: ExerciseInputs, injector: Injector): void {
      store._loadExercise(inputs.date, inputs.seriesNumber, injector);
      store._setQuestionNumber(inputs.questionNumber, { injector });
    },
  })),
);
