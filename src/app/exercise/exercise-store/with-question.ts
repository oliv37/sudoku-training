import { Signal, computed } from '@angular/core';
import {
  patchState,
  signalMethod,
  signalStoreFeature,
  type,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { ExerciseContent, Question } from '../exercise-model';
import { QuestionState } from './with-question-model';

const initialState: QuestionState = { questionNumber: 1 };

export function withQuestion() {
  return signalStoreFeature(
    { props: type<{ exercise: Signal<ExerciseContent | null> }>() },

    withState(initialState),

    withComputed(({ exercise, questionNumber }) => {
      const questionCount = computed(() => {
        const loadedExercise = exercise();
        if (loadedExercise === null) {
          return 0;
        }
        return loadedExercise.questions.length;
      });

      const question = computed(() => findQuestion(exercise(), questionNumber()));

      const isQuestionNotFound = computed(() => exercise() !== null && question() === null);

      const hasPreviousQuestion = computed(() => questionNumber() > 1);
      const hasNextQuestion = computed(() => questionNumber() < questionCount());

      return {
        questionCount,
        question,
        isQuestionNotFound,
        hasPreviousQuestion,
        hasNextQuestion,
      };
    }),

    withMethods((store) => ({
      _setQuestionNumber: signalMethod<number>((questionNumber) => {
        patchState(store, { questionNumber });
      }),

      showPreviousQuestion(): void {
        if (!store.hasPreviousQuestion()) {
          return;
        }
        patchState(store, (state) => ({ questionNumber: state.questionNumber - 1 }));
      },

      showFirstQuestion(): void {
        patchState(store, { questionNumber: 1 });
      },

      showNextQuestion(): void {
        if (!store.hasNextQuestion()) {
          return;
        }
        patchState(store, (state) => ({ questionNumber: state.questionNumber + 1 }));
      },
    })),
  );
}

function findQuestion(exercise: ExerciseContent | null, questionNumber: number): Question | null {
  if (exercise === null || questionNumber < 1 || questionNumber > exercise.questions.length) {
    return null;
  }
  return exercise.questions[questionNumber - 1];
}
