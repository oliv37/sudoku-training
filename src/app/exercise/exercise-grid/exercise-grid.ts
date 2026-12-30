import { Component, computed, input } from '@angular/core';
import { Grid } from '../../grid/grid';
import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { DisplayedSolution } from '../exercise-solution/exercise-solution-model';
import { Move } from '../exercise-model';
import { getGridDrawing } from './exercise-grid-drawing-utils';

/** The parent places and sizes the host (a column of the `Exercise` grid). */
@Component({
  selector: 'app-exercise-grid',
  imports: [Grid],
  template: `
    <!-- Square, shrinks when the height runs out; the grid is the largest square that fits. -->
    <div class="aspect-square min-h-0 w-full shrink @container-size">
      <app-grid
        [drawing]="drawing()"
        [label]="label()"
        class="mx-auto aspect-square w-[min(100cqw,100cqh)] overflow-hidden rounded-lg shadow-[0_1px_0_var(--color-line),0_6px_18px_color-mix(in_srgb,var(--color-navy)_12%,transparent)]"
      />
    </div>
  `,
})
export class ExerciseGrid {
  readonly move = input.required<Move>();
  /** 1 = first move. */
  readonly moveNumber = input.required<number>();
  /** Null until the solution is shown. */
  readonly displayedSolution = input<DisplayedSolution | null>(null);

  /** Rebuilt at each animation step: only the hidden flags change, so nothing moves. */
  protected readonly drawing = computed(() =>
    getGridDrawing(this.move(), this.displayedSolution()),
  );

  /** For screen readers. */
  protected readonly label = computed(() => {
    const move = this.move();
    const startCellName = getCellName(move.startCell);
    const label = `Sudoku grid, move ${this.moveNumber()}. Green start cell ${startCellName}, red zone ${move.redZone.name}.`;
    if (this.displayedSolution() === null) {
      return label;
    }
    return `${label} Solution diagram shown.`;
  });
}
