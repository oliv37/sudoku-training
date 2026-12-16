import { Signal, computed, linkedSignal } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withLinkedState,
  withMethods,
} from '@ngrx/signals';
import { getCellCandidates } from '../exercise-cells/exercise-cells-utils';
import { findSolution } from '../exercise-solution/exercise-solution-utils';
import { Question } from '../exercise-model';
import { Candidate, CandidateState, CandidateWithState } from './with-answer-model';

/** A wrong digit only marks its button: the user keeps looking until an accepted one. */
export function withAnswer() {
  return signalStoreFeature(
    { props: type<{ question: Signal<Question | null> }>() },

    withComputed((store) => ({
      candidates: computed(() => toCandidates(store.question())),
    })),

    withLinkedState((store) => ({
      /** In the order they were clicked; back to none for every new question. */
      selectedCandidates: linkedSignal<Question | null, Candidate[]>({
        source: store.question,
        computation: () => [],
      }),
    })),

    withComputed((store) => {
      const selectedCorrectCandidate = computed(
        (): Candidate | null => store.selectedCandidates().find(isCorrect) ?? null,
      );

      const isCorrectAnswerFound = computed(() => selectedCorrectCandidate() !== null);

      /** Announced to screen readers when wrong. */
      const lastSelectedCandidate = computed(
        (): Candidate | null => store.selectedCandidates().at(-1) ?? null,
      );

      const candidatesWithState = computed((): CandidateWithState[] =>
        store.candidates().map((candidate) => ({
          digit: candidate.digit,
          state: getCandidateState(candidate, store.selectedCandidates(), isCorrectAnswerFound()),
        })),
      );

      return {
        selectedCorrectCandidate,
        isCorrectAnswerFound,
        lastSelectedCandidate,
        candidatesWithState,
      };
    }),

    withMethods((store) => ({
      /** Ignored once found, and for a digit already chosen. */
      selectAnswer(digit: number): void {
        const candidate = findCandidate(store.candidates(), digit);
        if (
          candidate === undefined ||
          isSelected(store.selectedCandidates(), digit) ||
          store.isCorrectAnswerFound()
        ) {
          return;
        }
        patchState(store, (state) => ({
          selectedCandidates: [...state.selectedCandidates, candidate],
        }));
      },

      resetAnswer(): void {
        patchState(store, { selectedCandidates: [] });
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
    correct: findSolution(question, digit) !== null,
  }));
}

function findCandidate(candidates: Candidate[], digit: number): Candidate | undefined {
  return candidates.find((candidate) => candidate.digit === digit);
}

function isSelected(selectedCandidates: Candidate[], digit: number): boolean {
  return findCandidate(selectedCandidates, digit) !== undefined;
}

function isCorrect(candidate: Candidate): boolean {
  return candidate.correct;
}

function getCandidateState(
  candidate: Candidate,
  selectedCandidates: Candidate[],
  isCorrectAnswerFound: boolean,
): CandidateState {
  const selected = isSelected(selectedCandidates, candidate.digit);
  if (selected && candidate.correct) {
    return 'correct';
  }
  if (selected && !candidate.correct) {
    return 'wrong';
  }
  if (!selected && isCorrectAnswerFound) {
    return 'inactive';
  }
  return 'idle';
}
