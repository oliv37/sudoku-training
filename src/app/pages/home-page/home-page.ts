import { Component } from '@angular/core';
import { Exercise } from '../../exercise/exercise';
import { PuzzleLinks } from '../../puzzle/puzzle-links/puzzle-links';
import { getFirstSeriesNumber, getLatestPuzzle, getSeriesPaths } from '../../puzzle/puzzle-utils';

@Component({
  selector: 'app-home-page',
  imports: [Exercise, PuzzleLinks],
  host: { class: 'block' },
  template: `
    <!-- Fits the viewport minus the header, but at least 30rem: below that the page scrolls -->
    <section
      aria-label="Exercise"
      class="mx-auto flex h-[calc(100dvh-var(--header-height))] min-h-120 w-full max-w-xl flex-col justify-center px-4 py-4 md:landscape:max-w-none md:landscape:pt-8 md:landscape:pb-14"
    >
      <!-- Changing question keeps the URL "/"; a series link leads to its exercise page -->
      <app-exercise
        [date]="latestPuzzle.date"
        [seriesNumber]="latestPuzzleFirstSeriesNumber"
        [seriesPaths]="latestPuzzleSeriesPaths"
        [questionNumber]="1"
        class="min-h-0 shrink"
      />
    </section>

    <app-puzzle-links class="px-4 py-8" />
  `,
})
export class HomePage {
  protected readonly latestPuzzle = getLatestPuzzle();
  protected readonly latestPuzzleFirstSeriesNumber = getFirstSeriesNumber(this.latestPuzzle);
  protected readonly latestPuzzleSeriesPaths = getSeriesPaths(this.latestPuzzle);
}
