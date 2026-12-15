import { Injector, Signal, computed, signal } from '@angular/core';
import { HttpResourceRef, httpResource } from '@angular/common/http';
import { signalStoreFeature, withComputed, withMethods, withProps } from '@ngrx/signals';
import { getExerciseFileUrl, parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { findPuzzle } from '../../puzzle/puzzle-utils';
import { ExerciseContent } from '../exercise-model';

export function withExerciseFile() {
  return signalStoreFeature(
    withProps(() => ({
      _exerciseResource: signal<HttpResourceRef<ExerciseContent | undefined> | null>(null),
    })),

    withComputed(({ _exerciseResource }) => ({
      /** Null while a file loads: the skeleton is shown. */
      exercise: computed(() => findExercise(_exerciseResource())),
      hasLoadError: computed(() => _exerciseResource()?.error() !== undefined),
      isLoading: computed(() => _exerciseResource()?.isLoading() ?? false),
    })),

    withComputed(({ exercise }) => ({
      exerciseDate: computed(() => {
        const loadedExercise = exercise();
        if (loadedExercise === null) {
          return '';
        }
        return loadedExercise.date;
      }),
    })),

    withMethods(({ _exerciseResource }) => ({
      _loadExercise(date: Signal<string>, seriesNumber: Signal<number>, injector: Injector): void {
        const exerciseResource = httpResource(
          () => {
            const exerciseFileUrl = findExerciseFileUrl(date(), seriesNumber());
            if (exerciseFileUrl === null) {
              // Thrown inside the request: an unknown puzzle puts the resource in error, as a missing file would.
              throw new Error(`No puzzle on ${date()}`);
            }
            return exerciseFileUrl;
          },
          {
            parse: parseExerciseFile,
            injector,
          },
        );
        _exerciseResource.set(exerciseResource);
      },

      retryLoad(): void {
        _exerciseResource()?.reload();
      },
    })),
  );
}

function findExerciseFileUrl(date: string, seriesNumber: number): string | null {
  const puzzle = findPuzzle(date);
  if (puzzle === undefined) {
    return null;
  }
  return getExerciseFileUrl(puzzle, seriesNumber);
}

function findExercise(
  exerciseResource: HttpResourceRef<ExerciseContent | undefined> | null,
): ExerciseContent | null {
  if (exerciseResource === null || !exerciseResource.hasValue()) {
    return null;
  }
  return exerciseResource.value();
}
