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
      /** Both must already be set: `httpResource` reads the prerendered data only at creation. */
      loadExercise(date: Signal<string>, seriesNumber: Signal<number>): void {
        const exerciseResource = httpResource(() => getExerciseFileUrl(date(), seriesNumber()), {
          parse: parseExerciseFile,
          injector: _injector,
        });
        _exerciseResource.set(exerciseResource);
      },
    })),
  );
}

/** Undefined: `newExercise` while a file loads, `previousExercise` on the very first load. */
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
