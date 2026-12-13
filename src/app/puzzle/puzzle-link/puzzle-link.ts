import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Grid } from '../../grid/grid';
import { GridDrawing, DrawnDigit } from '../../grid/grid-model';
import { Puzzle } from '../puzzle-model';
import { getFirstSeries } from '../puzzle-utils';

@Component({
  selector: 'app-puzzle-link',
  imports: [RouterLink, Grid],
  host: { class: 'block' },
  template: `
    <a
      [routerLink]="path()"
      [attr.aria-current]="ariaCurrent()"
      class="block rounded-lg p-2 transition-colors hover:bg-line/40 focus-visible:outline-2 focus-visible:outline-chain"
      [class.ring-2]="current()"
      [class.ring-navy]="current()"
    >
      <app-grid [drawing]="thumbnail()" aria-hidden="true" class="mb-2" />
      <span class="block font-semibold">{{ puzzle().title }}</span>
      <span class="block text-sm text-muted">{{ moveCountLabel() }}</span>
    </a>
  `,
})
export class PuzzleLink {
  readonly puzzle = input.required<Puzzle>();
  readonly current = input.required<boolean>();

  protected readonly path = computed(
    () => `/puzzle/${this.puzzle().date}/exercise/${getFirstSeries(this.puzzle())}`,
  );
  protected readonly ariaCurrent = computed(() => (this.current() ? 'page' : null));
  protected readonly moveCountLabel = computed(() => getMoveCountLabel(this.puzzle().moveCount));
  protected readonly thumbnail = computed(() => getInitDrawing(this.puzzle()));
}

function getMoveCountLabel(moveCount: number): string {
  if (moveCount === 1) {
    return '1 move';
  }
  return `${moveCount} moves`;
}

function getInitDrawing(puzzle: Puzzle): GridDrawing {
  return { digits: getDigits(puzzle.initDigits) };
}

function getDigits(initDigits: string): DrawnDigit[] {
  const digits: DrawnDigit[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const initDigit = Number(initDigits[r * 9 + c]);
      if (initDigit !== 0) {
        digits.push({ cell: [r, c], digit: initDigit });
      }
    }
  }
  return digits;
}
