import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { Exercise } from '../../exercise/exercise';
import { PuzzleLinks } from '../../puzzle/puzzle-links/puzzle-links';
import { findPuzzle, getQuestionPath, getSeriesPaths } from '../../puzzle/puzzle-utils';

@Component({
  selector: 'app-exercise-page',
  imports: [Exercise, PuzzleLinks],
  host: { class: 'block' },
  template: `
    <!-- Fits the viewport minus the header, but at least 30rem: below that the page scrolls -->
    <section
      aria-label="Exercise"
      class="mx-auto flex h-[calc(100dvh-var(--header-height))] min-h-120 w-full max-w-xl flex-col justify-center px-4 py-4 md:landscape:max-w-none md:landscape:pt-8 md:landscape:pb-14"
    >
      <app-exercise
        [date]="date()"
        [seriesNumber]="seriesNumber()"
        [seriesPaths]="seriesPaths()"
        [questionNumber]="questionNumber()"
        (questionNumberChange)="showQuestionUrl($event)"
        class="min-h-0 shrink"
      />
    </section>

    <app-puzzle-links [currentPuzzleDate]="date()" class="px-4 py-8" />
  `,
})
export class ExercisePage {
  readonly date = input.required<string>();
  readonly seriesNumber = input.required({ transform: numberAttribute });
  readonly questionNumber = input.required({ transform: numberAttribute });

  protected readonly seriesPaths = computed(() => getPuzzleSeriesPaths(this.date()));

  private readonly router = inject(Router);

  /** The question is already shown: only the URL follows. */
  protected showQuestionUrl(questionNumber: number): void {
    void this.router.navigateByUrl(
      getQuestionPath(this.date(), this.seriesNumber(), questionNumber),
      { replaceUrl: true },
    );
  }
}

function getPuzzleSeriesPaths(date: string): string[] {
  const puzzle = findPuzzle(date);
  // The route guard checked that the puzzle exists.
  if (puzzle === undefined) {
    return [];
  }
  return getSeriesPaths(puzzle);
}
