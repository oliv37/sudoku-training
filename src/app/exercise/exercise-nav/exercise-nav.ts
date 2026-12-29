import { Component, computed, input, output } from '@angular/core';

/** ‹ › buttons and ← → keys; the parent changes the question through the outputs. */
@Component({
  selector: 'app-exercise-nav',
  host: {
    '(document:keydown)': 'onKeydown($event)',
  },
  templateUrl: './exercise-nav.html',
})
export class ExerciseNav {
  /** 1 = first question. */
  readonly questionNumber = input.required<number>();
  readonly questionCount = input.required<number>();
  readonly hasPrevious = input.required<boolean>();
  readonly hasNext = input.required<boolean>();

  readonly previous = output();
  readonly next = output();

  /** Width reserved for each number around the bar, so 9 → 10 does not shift it. */
  protected readonly questionNumberWidth = computed(() => String(this.questionCount()).length);
  protected readonly progressPercent = computed(
    () => (this.questionNumber() / this.questionCount()) * 100,
  );

  protected onKeydown(event: KeyboardEvent): void {
    if (this.shouldIgnoreKey(event)) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      // The arrow would otherwise scroll the page sideways.
      event.preventDefault();
      this.previous.emit();
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next.emit();
      return;
    }
  }

  /** Keys that belong to someone else and must not change the question. */
  private shouldIgnoreKey(event: KeyboardEvent): boolean {
    // Already handled by another element of the page.
    if (event.defaultPrevented) {
      return true;
    }
    // With a modifier, the arrows are browser shortcuts (history, text selection).
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return true;
    }
    // In a form field the arrows move the text cursor.
    if (this.isTypingInFormField(event)) {
      return true;
    }
    return false;
  }

  private isTypingInFormField(event: KeyboardEvent): boolean {
    const target = event.target;
    return (
      target instanceof Element &&
      target.closest('input, textarea, select, [contenteditable="true"]') !== null
    );
  }
}
