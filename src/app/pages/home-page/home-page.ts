import { Component } from '@angular/core';
import { Exercise } from '../../exercise/exercise';
import { PuzzleLinks } from '../../puzzle/puzzle-links/puzzle-links';
import { getFirstSeriesNumber, getLatestPuzzle } from '../../puzzle/puzzle-utils';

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
      <app-exercise
        [date]="latestPuzzle.date"
        [seriesNumber]="latestPuzzleFirstSeriesNumber"
        [questionNumber]="1"
        class="min-h-0 shrink"
      />
    </section>

    <app-puzzle-links [currentPuzzleDate]="latestPuzzle.date" class="px-4 py-8" />
  `,
})
export class HomePage {
  protected readonly latestPuzzle = getLatestPuzzle();
  protected readonly latestPuzzleFirstSeriesNumber = getFirstSeriesNumber(this.latestPuzzle);
}
