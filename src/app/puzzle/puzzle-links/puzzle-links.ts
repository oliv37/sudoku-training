import { Component, input } from '@angular/core';
import { PuzzleLink } from '../puzzle-link/puzzle-link';
import { PUZZLE_SUMMARIES } from '../puzzle-summary/puzzle-summary-utils';

@Component({
  selector: 'app-puzzle-links',
  imports: [PuzzleLink],
  host: { class: 'block' },
  template: `
    <nav aria-label="Puzzles">
      <ul class="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]">
        @for (puzzleSummary of puzzleSummaries; track puzzleSummary.date) {
          <li>
            <app-puzzle-link
              [puzzleSummary]="puzzleSummary"
              [current]="puzzleSummary.date === currentPuzzleDate()"
            />
          </li>
        }
      </ul>
    </nav>
  `,
})
export class PuzzleLinks {
  readonly currentPuzzleDate = input<string>();

  protected readonly puzzleSummaries = PUZZLE_SUMMARIES;
}
