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

const initialState = {
  // 1 = first move; it may not exist in the exercise.
  moveNumber: 1,
};

export function withMove() {
  return signalStoreFeature(
    { props: type<{ exercise: Signal<ExerciseContent | null> }>() },

    withState(initialState),

    withComputed((store) => {
      const moveCount = computed(() => {
        const exercise = store.exercise();
        if (exercise === null) {
          return 0;
        }
        return exercise.moves.length;
      });

      const move = computed(() => findMove(store.exercise(), store.moveNumber()));

      const isMoveNotFound = computed(() => store.exercise() !== null && move() === null);

      const hasPreviousMove = computed(() => store.moveNumber() > 1);
      const hasNextMove = computed(() => store.moveNumber() < moveCount());

      return {
        moveCount,
        move,
        isMoveNotFound,
        hasPreviousMove,
        hasNextMove,
      };
    }),

    withMethods((store) => ({
      _setMoveNumber: signalMethod<number>((moveNumber) => {
        patchState(store, { moveNumber });
      }),

      showPreviousMove(): void {
        if (!store.hasPreviousMove()) {
          return;
        }
        patchState(store, (state) => ({ moveNumber: state.moveNumber - 1 }));
      },

      showFirstMove(): void {
        patchState(store, { moveNumber: 1 });
      },

      showNextMove(): void {
        if (!store.hasNextMove()) {
          return;
        }
        patchState(store, (state) => ({ moveNumber: state.moveNumber + 1 }));
      },
    })),
  );
}

function findMove(exercise: ExerciseContent | null, moveNumber: number): Move | null {
  if (exercise === null || moveNumber < 1 || moveNumber > exercise.moves.length) {
    return null;
  }
  return exercise.moves[moveNumber - 1];
}
