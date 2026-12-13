import { Signal, computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
} from '@ngrx/signals';
import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { getCellCandidates } from '../exercise-cells/exercise-cells-utils';
import { Frame } from '../exercise-solution/exercise-solution-model';
import { Question } from '../exercise-model';
import {
  AnswerSummary,
  CandidateState,
  ExerciseAnswerResult,
  ExerciseCandidate,
} from './with-answer-model';

/** A wrong digit only marks its button: the user keeps looking until an accepted one. */
export function withAnswer() {
  return signalStoreFeature(
    { props: type<{ question: Signal<Question | null> }>() },

    // Both back to empty for every new question.
    withLinkedState(({ question }) => ({
      foundDigit: linkedSignal<Question | null, number | null>({
        source: question,
        computation: () => null,
      }),
      wrongDigits: linkedSignal<Question | null, number[]>({
        source: question,
        computation: () => [],
      }),
    })),

    withComputed(({ question, foundDigit, wrongDigits }) => {
      const found = computed(() => foundDigit() !== null);

      const solution = computed((): Frame[] | null => {
        const currentQuestion = question();
        const digit = foundDigit();
        if (currentQuestion === null || digit === null) {
          return null;
        }
        return findAcceptedSolution(currentQuestion, digit);
      });

      const candidates = computed((): ExerciseCandidate[] => {
        const currentQuestion = question();
        if (currentQuestion === null) {
          return [];
        }
        const summary: AnswerSummary = { foundDigit: foundDigit(), wrongDigits: wrongDigits() };
        const digits = getCellCandidates(currentQuestion, currentQuestion.startCell);
        return digits.map((digit) => ({ digit, state: getCandidateState(digit, summary) }));
      });

      /** Announced to screen readers: the button itself loses the focus. */
      const lastWrongDigit = computed((): number | null => {
        if (found()) {
          return null;
        }
        return wrongDigits().at(-1) ?? null;
      });

      const result = computed((): ExerciseAnswerResult | null => {
        const currentQuestion = question();
        const digit = foundDigit();
        if (currentQuestion === null || digit === null) {
          return null;
        }
        return { explanation: getExplanation(currentQuestion, digit) };
      });

      return { found, solution, candidates, lastWrongDigit, result };
    }),

    withMethods((store) => ({
      /** Ignored once found, and for a digit already marked wrong. */
      choose(digit: number): void {
        const currentQuestion = store.question();
        if (currentQuestion === null || store.found() || store.wrongDigits().includes(digit)) {
          return;
        }
        if (findAcceptedSolution(currentQuestion, digit) !== null) {
          patchState(store, { foundDigit: digit });
          return;
        }
        patchState(store, (state) => ({ wrongDigits: [...state.wrongDigits, digit] }));
      },

      reset(): void {
        patchState(store, { foundDigit: null, wrongDigits: [] });
      },
    })),
  );
}

/** The expected answer or one of the other accepted answers. */
function findAcceptedSolution(question: Question, digit: number): Frame[] | null {
  if (digit === question.expectedAnswer) {
    return question.solution;
  }
  const otherAnswer = question.otherAnswers.find((other) => other.answer === digit);
  if (otherAnswer === undefined) {
    return null;
  }
  return otherAnswer.solution;
}

function getCandidateState(
  digit: number,
  { foundDigit, wrongDigits }: AnswerSummary,
): CandidateState {
  if (digit === foundDigit) {
    return 'found';
  }
  if (wrongDigits.includes(digit)) {
    return 'wrong';
  }
  if (foundDigit !== null) {
    return 'inactive';
  }
  return 'idle';
}

function getExplanation(question: Question, eliminated: number): string {
  const startCellName = getCellName(question.startCell);
  return `${question.contradiction}, so ${startCellName} ≠ ${eliminated}.`;
}
