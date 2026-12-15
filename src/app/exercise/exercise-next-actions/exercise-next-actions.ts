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
        #nextQuestionButton
        type="button"
        class="cursor-pointer rounded-lg border-2 border-navy bg-navy px-4 py-1 text-sm font-semibold text-white transition-colors hover:border-chain hover:bg-chain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain md:landscape:px-5 md:landscape:py-1.5 md:landscape:text-base"
        (click)="showNextQuestion.emit()"
      >
        Next question <span aria-hidden="true">→</span>
      </button>
    } @else {
      <button
        #firstQuestionButton
        type="button"
        [class]="secondaryButtonClasses"
        (click)="showFirstQuestion.emit()"
      >
        <span aria-hidden="true">⏮</span> First question
      </button>
    }
  `,
})
export class ExerciseNextActions {
  readonly hasNext = input(false);

  /** Named `resetAnswer`, not `reset`, which is a native DOM event. */
  readonly resetAnswer = output();
  readonly showNextQuestion = output();
  readonly showFirstQuestion = output();

  protected readonly secondaryButtonClasses = SECONDARY_BUTTON_CLASSES;

  private readonly nextQuestionButton =
    viewChild<ElementRef<HTMLButtonElement>>('nextQuestionButton');

  private readonly firstQuestionButton =
    viewChild<ElementRef<HTMLButtonElement>>('firstQuestionButton');

  /** Called by the parent once answered, when a next question exists. */
  focusNextQuestionButton(): void {
    this.nextQuestionButton()?.nativeElement.focus();
  }

  /** Called by the parent once answered, on the last question. */
  focusFirstQuestionButton(): void {
    this.firstQuestionButton()?.nativeElement.focus();
  }
}
