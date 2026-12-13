import { Component, input } from '@angular/core';
import { PuzzleLink } from '../puzzle-link/puzzle-link';
import { PUZZLES } from '../puzzle-utils';

@Component({
  selector: 'app-puzzle-links',
  imports: [PuzzleLink],
  host: { class: 'block' },
  template: `
    <nav aria-label="Puzzles">
      <ul class="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]">
        @for (puzzle of puzzles; track puzzle.date) {
          <li>
            <app-puzzle-link [puzzle]="puzzle" [current]="puzzle.date === currentPuzzleDate()" />
          </li>
        }
      </ul>
    </nav>
  `,
})
export class PuzzleLinks {
  readonly currentPuzzleDate = input.required<string>();

  protected readonly puzzles = PUZZLES;
}
