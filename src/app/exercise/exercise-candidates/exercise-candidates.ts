import { Component, ElementRef, computed, input, output, viewChildren } from '@angular/core';
import { CandidateState, CandidateWithState } from '../exercise-store/with-answer-model';

const BUTTON_BASE_CLASSES =
  'h-11 min-w-11 rounded-lg border-2 px-3 text-xl font-bold tabular-nums ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain ' +
  'md:landscape:h-16 md:landscape:min-w-16 md:landscape:rounded-xl md:landscape:text-3xl';

const BUTTON_STATE_CLASSES: Record<CandidateState, string> = {
  // Hover fade only on unanswered buttons: result colors (and back to idle) appear instantly.
  idle: 'cursor-pointer border-line bg-white text-navy hover:border-navy hover:transition-colors',
  correct: 'border-hyp bg-hyp-bg text-navy',
  // Grey, not red: red is the target zone of the grid.
  wrong: 'border-line bg-line/40 text-muted line-through',
  inactive: 'border-line bg-white text-navy opacity-40',
};

/** What screen readers say before the digit, since the colors are not seen. */
const STATE_LABELS: Record<CandidateState, string> = {
  idle: 'Eliminate',
  correct: 'Correct:',
  wrong: 'Wrong:',
  inactive: 'Candidate',
};

@Component({
  selector: 'app-exercise-candidates',
  host: {
    role: 'group',
    '[attr.aria-labelledby]': 'labelledBy()',
    class: 'flex flex-wrap justify-center gap-2 md:landscape:gap-3',
  },
  template: `
    @for (button of buttons(); track button.digit) {
      <button
        #candidateButton
        type="button"
        [class]="button.classes"
        [attr.aria-label]="button.label"
        [disabled]="button.disabled"
        (click)="selectAnswer.emit(button.digit)"
      >
        {{ button.digit }}
      </button>
    }
  `,
})
export class ExerciseCandidates {
  readonly candidates = input.required<CandidateWithState[]>();
  /** Id of the element that names the group (the question). */
  readonly labelledBy = input.required<string>();
  readonly selectAnswer = output<number>();

  protected readonly buttons = computed(() => this.candidates().map(toCandidateButton));

  private readonly candidateButtons =
    viewChildren<ElementRef<HTMLButtonElement>>('candidateButton');

  /** Called by the parent after a reset, so keyboard users can answer again right away. */
  focusFirstCandidate(): void {
    const firstButton = this.candidateButtons()[0];
    firstButton?.nativeElement.focus();
  }

  /** After a wrong answer, its button is disabled: the next one still enabled, else the first. */
  focusEnabledCandidateAfter(digit: number): void {
    const elements = this.candidateButtons();
    const enabledIndexes = this.buttons()
      .map((button, index) => ({ button, index }))
      .filter(({ button }) => !button.disabled);
    const next = enabledIndexes.find(({ button }) => button.digit > digit) ?? enabledIndexes[0];
    if (next !== undefined) {
      elements[next.index].nativeElement.focus();
    }
  }
}

function toCandidateButton(candidate: CandidateWithState) {
  return {
    digit: candidate.digit,
    disabled: candidate.state !== 'idle',
    classes: `${BUTTON_BASE_CLASSES} ${BUTTON_STATE_CLASSES[candidate.state]}`,
    label: `${STATE_LABELS[candidate.state]} ${candidate.digit}`,
  };
}
