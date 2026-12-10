import { Component } from '@angular/core';
import { Exercise } from '../../exercise/exercise';
import { PuzzleLinks } from '../../puzzle/puzzle-links/puzzle-links';
import { getLatestPuzzleSummary } from '../../puzzle/puzzle-summary/puzzle-summary-utils';

@Component({
  selector: 'app-home',
  imports: [Exercise, PuzzleLinks],
  host: { class: 'block' },
  template: `
    <!-- Exercise screen: never taller than the viewport minus the header (the grid shrinks to fit),
         but never shorter than 30rem — below that the page scrolls instead of shrinking the grid. -->
    <section
      aria-label="Exercise"
      class="mx-auto flex h-[calc(100dvh-var(--header-height))] min-h-120 w-full max-w-xl flex-col justify-center px-4 py-4 md:landscape:max-w-none md:landscape:pt-8 md:landscape:pb-14"
    >
      <app-exercise [date]="latestPuzzleDate" class="min-h-0 shrink" />
    </section>

    <app-puzzle-links class="px-4 py-8" />
  `,
})
export class Home {
  protected readonly latestPuzzleDate = getLatestPuzzleSummary().date;
}
