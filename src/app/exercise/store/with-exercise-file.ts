import { computed } from '@angular/core';
import { httpResource } from '@angular/common/http';
import {
  patchState,
  signalMethod,
  signalStoreFeature,
  withComputed,
  withMethods,
  withProps,
  withState,
} from '@ngrx/signals';
import { getExerciseFileUrl, parseExerciseFile } from '../exercise-file/exercise-file';
import { ExerciseData } from '../exercise-model';

interface ExerciseFileState {
  date: string | null;
}

const initialState: ExerciseFileState = {
  date: null,
};

/** Part of `ExerciseStore`: loads the exercise file of a date. */
export function withExerciseFile() {
  return signalStoreFeature(
    withState(initialState),

    withProps(({ date }) => ({
      // Private to the store.
      _exerciseResource: httpResource(() => findExerciseFileUrl(date()), {
        parse: parseExerciseFile,
      }),
    })),

    withComputed(({ _exerciseResource }) => ({
      exercise: computed((): ExerciseData | null => _exerciseResource.value() ?? null),
      hasLoadError: computed(() => _exerciseResource.error() !== undefined),
    })),

    withMethods((store) => ({
      setDate: signalMethod<string>((date) => {
        patchState(store, { date });
      }),
    })),
  );
}

function findExerciseFileUrl(date: string | null): string | undefined {
  if (date === null) {
    return undefined;
  }
  return getExerciseFileUrl(date);
}
