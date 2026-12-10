import { computed, linkedSignal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import {
  patchState,
  signalMethod,
  signalStoreFeature,
  withComputed,
  withLinkedState,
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

    withLinkedState(({ _exerciseResource }) => ({
      /** The previous exercise stays shown while the next one loads. */
      exercise: linkedSignal<ExerciseData | undefined, ExerciseData | null>({
        source: _exerciseResource.value,
        computation: (newExercise, previous) => getExercise(newExercise, previous?.value),
      }),
    })),

    withComputed(({ _exerciseResource, exercise }) => ({
      /** The previous exercise is still shown while the next one loads. False on the first load. */
      isReplacingExercise: computed(() => _exerciseResource.isLoading() && exercise() !== null),
      hasLoadError: computed(() => _exerciseResource.error() !== undefined),
    })),

    withMethods((store) => ({
      setDate: signalMethod<string>((date) => {
        patchState(store, { date });
      }),
    })),
  );
}

/**
 * `newExercise`: undefined while a file is loading.
 * `previousExercise`: the exercise shown so far; undefined on the very first load.
 */
function getExercise(
  newExercise: ExerciseData | undefined,
  previousExercise: ExerciseData | null | undefined,
): ExerciseData | null {
  if (newExercise !== undefined) {
    return newExercise;
  }
  if (previousExercise !== undefined) {
    return previousExercise;
  }
  return null;
}

function findExerciseFileUrl(date: string | null): string | undefined {
  if (date === null) {
    return undefined;
  }
  return getExerciseFileUrl(date);
}
