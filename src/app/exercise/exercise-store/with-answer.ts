import { Signal, computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
} from '@ngrx/signals';
import { getExplanationParts } from '../exercise-explanation/exercise-explanation-utils';
import { getCellCandidates } from '../exercise-cells/exercise-cells-utils';
import { Frame } from '../exercise-solution/exercise-solution-model';
import { Question } from '../exercise-model';
import { ExplanationPart } from '../exercise-explanation/exercise-explanation-model';
import { Candidate, CandidateState, CandidateWithState } from './with-answer-model';

/** A wrong digit only marks its button: the user keeps looking until an accepted one. */
export function withAnswer() {
  return signalStoreFeature(
    { props: type<{ question: Signal<Question | null> }>() },

    // Both back to unanswered for every new question.
    withLinkedState((store) => ({
      candidates: linkedSignal<Question | null, Candidate[]>({
        source: store.question,
        computation: (question) => toCandidates(question),
      }),
      lastSelectedDigit: linkedSignal<Question | null, number | null>({
        source: store.question,
        computation: () => null,
      }),
    })),

    withComputed((store) => {
      const selectedCorrectCandidate = computed(
        (): Candidate | null => store.candidates().find(isSelectedAndCorrect) ?? null,
      );

      const isCorrectAnswerFound = computed(() => selectedCorrectCandidate() !== null);

      const solutionFrames = computed((): Frame[] | null => {
        const question = store.question();
        const candidate = selectedCorrectCandidate();
        if (question === null || candidate === null) {
          return null;
        }
        return findSolution(question, candidate.digit);
      });

      const candidatesWithState = computed((): CandidateWithState[] =>
        store.candidates().map((candidate) => ({
          digit: candidate.digit,
          state: getCandidateState(candidate, isCorrectAnswerFound()),
        })),
      );

      /** Announced to screen readers: the button itself loses the focus. */
      const lastWrongDigit = computed((): number | null => {
        if (isCorrectAnswerFound()) {
          return null;
        }
        return store.lastSelectedDigit();
      });

      /** Why the candidate must be eliminated: "If RxCy is d, there is no d' left in <unit> (e.g. column 5)." */
      const solutionExplanation = computed((): ExplanationPart[] | null => {
        const question = store.question();
        const candidate = selectedCorrectCandidate();
        if (question === null || candidate === null) {
          return null;
        }
        return getExplanationParts(question, candidate.digit);
      });

      return {
        isCorrectAnswerFound,
        solutionFrames,
        candidatesWithState,
        lastWrongDigit,
        solutionExplanation,
      };
    }),

    withMethods((store) => ({
      /** Ignored once found, and for a digit already chosen. */
      selectAnswer(digit: number): void {
        const candidate = findCandidate(store.candidates(), digit);
        if (candidate === undefined || candidate.selected || store.isCorrectAnswerFound()) {
          return;
        }
        patchState(store, (state) => ({
          candidates: selectCandidate(state.candidates, digit),
          lastSelectedDigit: digit,
        }));
      },

      resetAnswer(): void {
        patchState(store, (state) => ({
          candidates: unselectCandidates(state.candidates),
          lastSelectedDigit: null,
        }));
      },
    })),
  );
}

function toCandidates(question: Question | null): Candidate[] {
  if (question === null) {
    return [];
  }
  const digits = getCellCandidates(question, question.startCell);
  return digits.map((digit) => ({
    digit,
    selected: false,
    correct: findSolution(question, digit) !== null,
  }));
}

function findCandidate(candidates: Candidate[], digit: number): Candidate | undefined {
  return candidates.find((candidate) => candidate.digit === digit);
}

function isSelectedAndCorrect(candidate: Candidate): boolean {
  return candidate.selected && candidate.correct;
}

function selectCandidate(candidates: Candidate[], digit: number): Candidate[] {
  return candidates.map((candidate) => {
    if (candidate.digit !== digit) {
      return candidate;
    }
    return { ...candidate, selected: true };
  });
}

function unselectCandidates(candidates: Candidate[]): Candidate[] {
  return candidates.map((candidate) => ({ ...candidate, selected: false }));
}

/** The expected answer or one of the other accepted answers. */
function findSolution(question: Question, digit: number): Frame[] | null {
  if (digit === question.expectedDigit) {
    return question.solution;
  }
  const otherAnswer = question.otherAnswers.find((other) => other.digit === digit);
  if (otherAnswer === undefined) {
    return null;
  }
  return otherAnswer.solution;
}

function getCandidateState(candidate: Candidate, isCorrectAnswerFound: boolean): CandidateState {
  if (candidate.selected && candidate.correct) {
    return 'correct';
  }
  if (candidate.selected && !candidate.correct) {
    return 'wrong';
  }
  if (!candidate.selected && isCorrectAnswerFound) {
    return 'inactive';
  }
  return 'idle';
}
