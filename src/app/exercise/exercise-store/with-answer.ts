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

export function withAnswer() {
  return signalStoreFeature(
    { props: type<{ question: Signal<Question | null> }>() },

    withLinkedState(({ question }) => ({
      /** Back to null for every new question. */
      answer: linkedSignal<Question | null, number | null>({
        source: question,
        computation: () => null,
      }),
    })),

    withComputed(({ question, answer }) => {
      const answered = computed(() => answer() !== null);

      /** The one place that decides whether the answer is accepted. */
      const acceptedSolution = computed((): Frame[] | null => {
        const currentQuestion = question();
        const chosenDigit = answer();
        if (currentQuestion === null || chosenDigit === null) {
          return null;
        }
        return findAcceptedSolution(currentQuestion, chosenDigit);
      });

      const found = computed(() => acceptedSolution() !== null);

      /** The chosen candidate's if accepted, else the expected answer's. */
      const solution = computed((): Frame[] | null => {
        const currentQuestion = question();
        if (currentQuestion === null || !answered()) {
          return null;
        }
        return acceptedSolution() ?? currentQuestion.solution;
      });

      const candidates = computed((): ExerciseCandidate[] => {
        const currentQuestion = question();
        if (currentQuestion === null) {
          return [];
        }
        const chosenDigit = answer();
        const isFound = found();
        const digits = getCellCandidates(currentQuestion, currentQuestion.startCell);
        return digits.map((digit) => ({
          digit,
          state: getCandidateState(digit, {
            chosenDigit,
            found: isFound,
            expectedDigit: currentQuestion.expectedAnswer,
          }),
        }));
      });

      const result = computed((): ExerciseAnswerResult | null => {
        const currentQuestion = question();
        const chosenDigit = answer();
        if (currentQuestion === null || chosenDigit === null) {
          return null;
        }
        const isFound = found();
        return {
          found: isFound,
          explanation: getExplanation(
            currentQuestion,
            getEliminatedDigit(currentQuestion, chosenDigit, isFound),
          ),
          missedClue: isFound ? null : currentQuestion.missedClue,
        };
      });

      return { answered, found, solution, candidates, result };
    }),

    withMethods((store) => ({
      /** Only the first click counts. */
      choose(digit: number): void {
        if (store.answered()) {
          return;
        }
        patchState(store, { answer: digit });
      },

      reset(): void {
        patchState(store, { answer: null });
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
  { chosenDigit, found, expectedDigit }: AnswerSummary,
): CandidateState {
  if (chosenDigit === null) {
    return 'idle';
  }
  if (digit === chosenDigit) {
    return found ? 'found' : 'wrong';
  }
  // After a wrong answer, point at the expected one.
  if (!found && digit === expectedDigit) {
    return 'answer';
  }
  return 'inactive';
}

/** The chosen digit if accepted, else the expected one. */
function getEliminatedDigit(question: Question, chosenDigit: number, found: boolean): number {
  if (found) {
    return chosenDigit;
  }
  return question.expectedAnswer;
}

function getExplanation(question: Question, eliminated: number): string {
  const startCellName = getCellName(question.startCell);
  return `${question.contradiction}, so ${startCellName} ≠ ${eliminated}.`;
}
