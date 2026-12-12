import { signalStore } from '@ngrx/signals';
import { withAnswer } from './with-answer';
import { withExerciseFile } from './with-exercise-file';
import { withNavigation } from './with-navigation';
import { withSolutionSteps } from './with-solution-steps';

/** Each feature builds on the previous one. */
export const ExerciseStore = signalStore(
  withExerciseFile(),
  withNavigation(),
  withAnswer(),
  withSolutionSteps(),
);
