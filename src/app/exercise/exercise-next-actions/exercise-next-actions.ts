import { Component, ElementRef, input, output, viewChild } from '@angular/core';

const SECONDARY_BUTTON_CLASSES =
  'cursor-pointer rounded-lg border-2 border-line bg-white px-4 py-1 text-sm font-semibold text-navy transition-colors hover:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain md:landscape:px-5 md:landscape:py-1.5 md:landscape:text-base';

@Component({
  selector: 'app-exercise-next-actions',
  host: { class: 'flex flex-wrap items-center justify-center gap-3' },
  template: `
    <button type="button" [class]="secondaryButtonClasses" (click)="resetAnswer.emit()">
      ↺ Reset
    </button>
    @if (hasNext()) {
      <button
        #nextMoveButton
        type="button"
        class="cursor-pointer rounded-lg border-2 border-navy bg-navy px-4 py-1 text-sm font-semibold text-white transition-colors hover:border-chain hover:bg-chain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain md:landscape:px-5 md:landscape:py-1.5 md:landscape:text-base"
        (click)="showNextMove.emit()"
      >
        Next move <span aria-hidden="true">→</span>
      </button>
    } @else {
      <button
        #firstMoveButton
        type="button"
        [class]="secondaryButtonClasses"
        (click)="showFirstMove.emit()"
      >
        <span aria-hidden="true">⏮</span> First move
      </button>
    }
  `,
})
export class ExerciseNextActions {
  readonly hasNext = input(false);

  /** Named `resetAnswer`, not `reset`, which is a native DOM event. */
  readonly resetAnswer = output();
  readonly showNextMove = output();
  readonly showFirstMove = output();

  protected readonly secondaryButtonClasses = SECONDARY_BUTTON_CLASSES;

  private readonly nextMoveButton = viewChild<ElementRef<HTMLButtonElement>>('nextMoveButton');

  private readonly firstMoveButton = viewChild<ElementRef<HTMLButtonElement>>('firstMoveButton');

  /** Called by the parent once the solution is shown, when a next move exists. */
  focusNextMoveButton(): void {
    this.nextMoveButton()?.nativeElement.focus();
  }

  /** Called by the parent once the solution is shown, on the last move. */
  focusFirstMoveButton(): void {
    this.firstMoveButton()?.nativeElement.focus();
  }
}
