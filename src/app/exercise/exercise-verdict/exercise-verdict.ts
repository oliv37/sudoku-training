import { Component, ElementRef, input, viewChild } from '@angular/core';

/** "Found!" or "Lost", followed by why the candidate must be eliminated. */
@Component({
  selector: 'app-exercise-verdict',
  host: { class: 'block' },
  template: `
    <p
      #verdict
      tabindex="-1"
      class="text-center text-base leading-snug focus:outline-none md:landscape:text-xl"
    >
      @if (found()) {
        <span class="mr-1 rounded-md border-2 border-hyp bg-hyp-bg px-1.5 font-bold">Found!</span>
      } @else {
        <span class="mr-1 rounded-md border-2 border-bad bg-bad-bg px-1.5 font-bold">Lost</span>
      }
      {{ explanation() }}
    </p>
  `,
})
export class ExerciseVerdict {
  readonly found = input.required<boolean>();
  readonly explanation = input.required<string>();

  private readonly verdict = viewChild.required<ElementRef<HTMLElement>>('verdict');

  /** Called by the parent on the last question, where there is no "Next question" button. */
  focus(): void {
    this.verdict().nativeElement.focus();
  }
}
