import { Injector, Signal, computed, inject, signal } from '@angular/core';
import { HttpResourceRef, httpResource } from '@angular/common/http';
import { signalStoreFeature, withComputed, withMethods, withProps } from '@ngrx/signals';
import { getExerciseFileUrl, parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { ExerciseContent } from '../exercise-model';

export function withExerciseFile() {
  return signalStoreFeature(
    // Private to the store.
    withProps(() => ({
      _injector: inject(Injector),
      _exerciseResource: signal<HttpResourceRef<ExerciseContent | undefined> | null>(null),
    })),

    withComputed(({ _exerciseResource }) => ({
      /** Null while a file loads: the skeleton is shown. */
      exercise: computed(() => findLoadedExercise(_exerciseResource())),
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

function findLoadedExercise(
  exerciseResource: HttpResourceRef<ExerciseContent | undefined> | null,
): ExerciseContent | null {
  if (exerciseResource === null || !exerciseResource.hasValue()) {
    return null;
  }
  return exerciseResource.value();
}
