import { Injector, Signal, computed, inject, signal } from '@angular/core';
import { HttpResourceRef, httpResource } from '@angular/common/http';
import { signalStoreFeature, withComputed, withMethods, withProps } from '@ngrx/signals';
import { getExerciseFileUrl, parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { findPuzzle } from '../../puzzle/puzzle-utils';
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
      isLoading: computed(() => _exerciseResource()?.isLoading() ?? false),
    })),

    withMethods(({ _injector, _exerciseResource }) => ({
      /** Both must already be set: `httpResource` reads the prerendered data only at creation. */
      loadExercise(date: Signal<string>, seriesNumber: Signal<number>): void {
        const exerciseResource = httpResource(() => getPuzzleFileUrl(date(), seriesNumber()), {
          parse: parseExerciseFile,
          injector: _injector,
        });
        _exerciseResource.set(exerciseResource);
      },

      retryLoad(): void {
        _exerciseResource()?.reload();
      },
    })),
  );
}

/** Thrown inside the request: an unknown puzzle puts the resource in error, as a missing file would. */
function getPuzzleFileUrl(date: string, seriesNumber: number): string {
  const puzzle = findPuzzle(date);
  if (puzzle === undefined) {
    throw new Error(`No puzzle on ${date}`);
  }
  return getExerciseFileUrl(puzzle, seriesNumber);
}

function findLoadedExercise(
  exerciseResource: HttpResourceRef<ExerciseContent | undefined> | null,
): ExerciseContent | null {
  if (exerciseResource === null || !exerciseResource.hasValue()) {
    return null;
  }
  return exerciseResource.value();
}
