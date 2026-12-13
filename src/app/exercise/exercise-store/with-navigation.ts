import { computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalMethod,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
  withState,
} from '@ngrx/signals';
import { ExerciseContent, Question } from '../exercise-model';

/** The question asked by the page (1 = first); the user then changes question inside the store. */
interface NavigationState {
  requestedQuestionNumber: number;
}

const initialState: NavigationState = { requestedQuestionNumber: 1 };

export function withNavigation() {
  return signalStoreFeature(
    { state: type<{ exercise: ExerciseContent | null }>() },

    withState(initialState),

    withLinkedState(({ exercise, requestedQuestionNumber }) => ({
      /** Back to the requested question for every new exercise or request. */
      questionIndex: linkedSignal({
        source: () => ({ loadedExercise: exercise(), number: requestedQuestionNumber() }),
        computation: ({ loadedExercise, number }) => getQuestionIndex(loadedExercise, number),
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
      /** Called with the `questionNumber` input of the component. */
      setRequestedQuestionNumber: signalMethod<number>((questionNumber) => {
        patchState(store, { requestedQuestionNumber: questionNumber });
      }),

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

/** A question number out of the exercise falls back to the first question. */
function getQuestionIndex(exercise: ExerciseContent | null, questionNumber: number): number {
  if (exercise === null || questionNumber < 1 || questionNumber > exercise.questions.length) {
    return 0;
  }
  return questionNumber - 1;
}
