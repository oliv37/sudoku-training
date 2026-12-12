import { computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
} from '@ngrx/signals';
import { ExerciseData, ExerciseQuestionData } from '../exercise-model';

/** Part of `ExerciseStore`: the current question of the exercise, previous / next question. */
export function withNavigation() {
  return signalStoreFeature(
    { state: type<{ exercise: ExerciseData | null }>() },

    withLinkedState(({ exercise }) => ({
      /** Index of the current question in `exercise.questions`. Back to 0 for every new exercise. */
      questionIndex: linkedSignal<ExerciseData | null, number>({
        source: exercise,
        computation: () => 0,
      }),
    })),

    withComputed(({ exercise, questionIndex }) => {
      const questionCount = computed(() => {
        const loadedExercise = exercise();
        if (loadedExercise === null) {
          return 0;
        }
        return loadedExercise.questions.length;
      });

      /** Name of the exercise (its puzzle date), shown in the navigation. */
      const exerciseName = computed(() => {
        const loadedExercise = exercise();
        if (loadedExercise === null) {
          return '';
        }
        return loadedExercise.name;
      });

      const question = computed((): ExerciseQuestionData | null => {
        const loadedExercise = exercise();
        if (loadedExercise === null) {
          return null;
        }
        return loadedExercise.questions[questionIndex()];
      });

      /** Number of the current question, as shown to the user (1 = first question). */
      const questionNumber = computed(() => questionIndex() + 1);

      const hasPrevious = computed(() => questionIndex() > 0);
      const hasNext = computed(() => questionIndex() < questionCount() - 1);

      return { questionCount, exerciseName, question, questionNumber, hasPrevious, hasNext };
    }),

    withMethods((store) => ({
      previous(): void {
        if (!store.hasPrevious()) {
          return;
        }
        patchState(store, (state) => ({ questionIndex: state.questionIndex - 1 }));
      },

      next(): void {
        if (!store.hasNext()) {
          return;
        }
        patchState(store, (state) => ({ questionIndex: state.questionIndex + 1 }));
      },
    })),
  );
}
