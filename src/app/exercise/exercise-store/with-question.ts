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
import { ExerciseContent, Move } from '../exercise-model';
import { QuestionState } from './with-question-model';

const initialState: QuestionState = { questionNumber: 1 };

export function withQuestion() {
  return signalStoreFeature(
    { props: type<{ exercise: Signal<ExerciseContent | null> }>() },

    withState(initialState),

    withComputed((store) => {
      const questionCount = computed(() => {
        const exercise = store.exercise();
        if (exercise === null) {
          return 0;
        }
        return exercise.moves.length;
      });

      const question = computed(() => findQuestion(store.exercise(), store.questionNumber()));

      const isQuestionNotFound = computed(() => store.exercise() !== null && question() === null);

      const hasPreviousQuestion = computed(() => store.questionNumber() > 1);
      const hasNextQuestion = computed(() => store.questionNumber() < questionCount());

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

function findQuestion(exercise: ExerciseContent | null, questionNumber: number): Move | null {
  if (exercise === null || questionNumber < 1 || questionNumber > exercise.moves.length) {
    return null;
  }
  return exercise.moves[questionNumber - 1];
}
