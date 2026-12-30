import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Button } from '../../shared/button/button';

@Component({
  selector: 'app-exercise-next-actions',
  imports: [Button],
  host: { class: 'flex flex-wrap items-center justify-center gap-3' },
  template: `
    <button type="button" appButton variant="secondary" (click)="hideSolution.emit()">
      Hide solution
    </button>
    @if (hasNext()) {
      <button #nextMoveButton type="button" appButton (click)="showNextMove.emit()">
        Next move <span aria-hidden="true">→</span>
      </button>
    } @else {
      <button
        #firstMoveButton
        type="button"
        appButton
        variant="secondary"
        (click)="showFirstMove.emit()"
      >
        <span aria-hidden="true">⏮</span> First move
      </button>
    }
  `,
})
export class ExerciseNextActions {
  readonly hasNext = input(false);

  readonly hideSolution = output();
  readonly showNextMove = output();
  readonly showFirstMove = output();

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
