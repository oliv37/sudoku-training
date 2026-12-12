import { Injector, Signal, computed, inject, linkedSignal, signal } from '@angular/core';
import { HttpResourceRef, httpResource } from '@angular/common/http';
import {
  signalStoreFeature,
  withComputed,
  withLinkedState,
  withMethods,
  withProps,
} from '@ngrx/signals';
import { getExerciseFileUrl, parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { ExerciseContent } from '../exercise-model';

/** Part of `ExerciseStore`: loads the exercise file of a date. */
export function withExerciseFile() {
  return signalStoreFeature(
    // Private to the store.
    withProps(() => ({
      _injector: inject(Injector),
      _exerciseResource: signal<HttpResourceRef<ExerciseContent | undefined> | null>(null),
    })),

    withLinkedState(({ _exerciseResource }) => ({
      /** The previous exercise stays shown while the next one loads. */
      exercise: linkedSignal<ExerciseContent | undefined, ExerciseContent | null>({
        source: () => _exerciseResource()?.value(),
        computation: (newExercise, previous) => getExercise(newExercise, previous?.value),
      }),
    })),

    withComputed(({ _exerciseResource, exercise }) => ({
      isReplacingExercise: computed(() => {
        const isLoading = _exerciseResource()?.isLoading() ?? false;
        return isLoading && exercise() !== null;
      }),
      hasLoadError: computed(() => _exerciseResource()?.error() !== undefined),
    })),

    withMethods(({ _injector, _exerciseResource }) => ({
      /** `date` must already be set: `httpResource` reads the prerendered data only at creation. */
      loadExercise(date: Signal<string>): void {
        const exerciseResource = httpResource(() => getExerciseFileUrl(date()), {
          parse: parseExerciseFile,
          injector: _injector,
        });
        _exerciseResource.set(exerciseResource);
      },
    })),
  );
}

/**
 * `newExercise`: undefined while a file is loading.
 * `previousExercise`: the exercise shown so far; undefined on the very first load.
 */
function getExercise(
  newExercise: ExerciseContent | undefined,
  previousExercise: ExerciseContent | null | undefined,
): ExerciseContent | null {
  if (newExercise !== undefined) {
    return newExercise;
  }
  if (previousExercise !== undefined) {
    return previousExercise;
  }
  return null;
}
