import { Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { Question } from '../exercise-model';

/** The instruction, and the button that shows the solution drawn by other components. */
@Component({
  selector: 'app-exercise-question',
  host: {
    class: 'flex flex-col items-center gap-2 md:landscape:gap-3',
  },
  template: `
    <h2
      class="text-center text-base leading-relaxed font-semibold md:landscape:text-2xl md:landscape:leading-relaxed"
    >
      Find the candidate in
      <span class="whitespace-nowrap rounded-md border-2 border-hyp bg-hyp-bg px-1.5">{{
        startCellName()
      }}</span>
      that leads to a contradiction in
      @if (question().redZone.kind === 'cell') {
        <span class="whitespace-nowrap rounded-md border-2 border-bad bg-bad-bg px-1.5">{{
          question().redZone.name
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
      {{ question().stepCount }}-step chain
    </p>
    @if (!solutionVisible()) {
      <button
        #showSolutionButton
        type="button"
        class="mt-2 cursor-pointer rounded-lg border-2 border-navy bg-navy px-4 py-1 text-sm font-semibold text-white transition-colors hover:border-chain hover:bg-chain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain md:landscape:px-5 md:landscape:py-1.5 md:landscape:text-base"
        (click)="showSolution.emit()"
      >
        Show solution
      </button>
    }
  `,
})
export class ExerciseQuestion {
  readonly question = input.required<Question>();
  readonly solutionVisible = input(false);
  readonly showSolution = output();

  protected readonly startCellName = computed(() => getCellName(this.question().startCell));

  private readonly showSolutionButton =
    viewChild<ElementRef<HTMLButtonElement>>('showSolutionButton');

  /** Called by the parent on a new question or once the solution is hidden again. */
  focusShowSolutionButton(): void {
    this.showSolutionButton()?.nativeElement.focus();
  }
}
