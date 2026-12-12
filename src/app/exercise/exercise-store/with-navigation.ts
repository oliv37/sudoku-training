import { computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
} from '@ngrx/signals';
import { ExerciseContent, Question } from '../exercise-model';

export function withNavigation() {
  return signalStoreFeature(
    { state: type<{ exercise: ExerciseContent | null }>() },

    withLinkedState(({ exercise }) => ({
      /** Back to 0 for every new exercise. */
      questionIndex: linkedSignal<ExerciseContent | null, number>({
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

      const exerciseDate = computed(() => {
        const loadedExercise = exercise();
        if (loadedExercise === null) {
          return '';
        }
        return loadedExercise.date;
      });

      const question = computed((): Question | null => {
        const loadedExercise = exercise();
        if (loadedExercise === null) {
          return null;
        }
        return loadedExercise.questions[questionIndex()];
      });

      /** 1 = first question. */
      const questionNumber = computed(() => questionIndex() + 1);

      const hasPrevious = computed(() => questionIndex() > 0);
      const hasNext = computed(() => questionIndex() < questionCount() - 1);

      return { questionCount, exerciseDate, question, questionNumber, hasPrevious, hasNext };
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
