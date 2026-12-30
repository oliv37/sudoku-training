import { Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { Button } from '../../shared/button/button';
import { Move } from '../exercise-model';

/** The statement of the move, and the button that shows the solution drawn by other components. */
@Component({
  selector: 'app-exercise-statement',
  imports: [Button],
  host: {
    class: 'flex flex-col items-center gap-2 md:landscape:gap-3',
  },
  template: `
    <h2
      class="text-center text-base leading-relaxed font-semibold md:landscape:text-2xl md:landscape:leading-relaxed"
    >
      A candidate in
      <span class="whitespace-nowrap rounded-md border-2 border-hyp bg-hyp-bg px-1.5">{{
        startCellName()
      }}</span>
      leads to a contradiction in
      @if (move().redZone.kind === 'cell') {
        <span class="whitespace-nowrap rounded-md border-2 border-bad bg-bad-bg px-1.5">{{
          move().redZone.name
        }}</span>.
      } @else {
        the
        <span
          class="whitespace-nowrap rounded-md border-2 border-dashed border-bad bg-bad-bg px-1.5"
          >red zone</span
        >.
      }
    </h2>
    <p
      class="text-center font-mono text-xs tracking-wider text-muted uppercase md:landscape:text-sm"
    >
      {{ move().stepCount }}-step chain
    </p>
    @if (!solutionVisible()) {
      <button
        #showSolutionButton
        type="button"
        appButton
        class="mt-2"
        (click)="showSolution.emit()"
      >
        Show solution
      </button>
    }
  `,
})
export class ExerciseStatement {
  readonly move = input.required<Move>();
  readonly solutionVisible = input(false);
  readonly showSolution = output();

  protected readonly startCellName = computed(() => getCellName(this.move().startCell));

  private readonly showSolutionButton =
    viewChild<ElementRef<HTMLButtonElement>>('showSolutionButton');

  /** Called by the parent on a new move or once the solution is hidden again. */
  focusShowSolutionButton(): void {
    this.showSolutionButton()?.nativeElement.focus();
  }
}
