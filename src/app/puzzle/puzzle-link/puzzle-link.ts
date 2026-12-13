import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Grid } from '../../grid/grid';
import { GridDrawing, DrawnDigit } from '../../grid/grid-model';
import { Puzzle } from '../puzzle-model';
import { getFirstSeriesNumber, getQuestionPath } from '../puzzle-utils';

@Component({
  selector: 'app-puzzle-link',
  imports: [RouterLink, Grid],
  host: { class: 'block' },
  template: `
    <a [routerLink]="path()" [attr.aria-current]="ariaCurrent()" [class]="linkClasses()">
      <app-grid [drawing]="thumbnail()" aria-hidden="true" class="mb-2" />
      <span class="block font-semibold">{{ puzzle().title }}</span>
    </a>
  `,
})
export class PuzzleLink {
  readonly puzzle = input.required<Puzzle>();
  readonly current = input.required<boolean>();

  protected readonly path = computed(() =>
    getQuestionPath(this.puzzle().date, getFirstSeriesNumber(this.puzzle()), 1),
  );
  // "true", not "page": on the home page, the link does not lead to the current URL.
  protected readonly ariaCurrent = computed(() => (this.current() ? 'true' : null));
  protected readonly linkClasses = computed(() => getLinkClasses(this.current()));
  protected readonly thumbnail = computed(() => getInitDrawing(this.puzzle()));
}

const LINK_CLASSES =
  'block rounded-lg p-2 transition-colors hover:bg-line/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain';
// A full blue ring: a lighter one would fall under the 3:1 contrast of a state indicator.
const CURRENT_LINK_CLASSES = `${LINK_CLASSES} bg-chain/8 ring-2 ring-chain`;

function getLinkClasses(current: boolean): string {
  if (current) {
    return CURRENT_LINK_CLASSES;
  }
  return LINK_CLASSES;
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
