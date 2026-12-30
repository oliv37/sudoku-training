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
      <button
        #nextMoveButton
        type="button"
        appButton
        class="flex items-center gap-1.5"
        (click)="showNextMove.emit()"
      >
        Next move
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          class="size-4"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    } @else {
      <button
        #firstMoveButton
        type="button"
        appButton
        variant="secondary"
        class="flex items-center gap-1.5"
        (click)="showFirstMove.emit()"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" class="size-4" fill="currentColor">
          <rect x="3" y="5" width="2.5" height="14" rx="1" />
          <path d="M13 5v14l-7-7zM21 5v14l-7-7z" />
        </svg>
        First move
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
