import { Component, ElementRef, computed, input, viewChild } from '@angular/core';
import { ExplanationPart, ExplanationStyle } from './exercise-explanation-model';

const BADGE_CLASSES = 'whitespace-nowrap rounded-md border-2 px-1.5 font-semibold';

/** The same badges as in the question. */
const STYLE_CLASSES: Record<ExplanationStyle, string> = {
  plain: '',
  strong: 'font-bold text-navy',
  'start-cell': `${BADGE_CLASSES} border-hyp bg-hyp-bg`,
  'red-unit': `${BADGE_CLASSES} border-dashed border-bad bg-bad-bg`,
  'red-cell': `${BADGE_CLASSES} border-bad bg-bad-bg`,
};

@Component({
  selector: 'app-exercise-explanation',
  host: { class: 'block' },
  template: `
    <p
      #explanation
      tabindex="-1"
      class="text-center text-base leading-relaxed focus:outline-none md:landscape:text-xl md:landscape:leading-relaxed"
    >
      <!-- Each part in its own element: no space added around the punctuation -->
      @for (part of styledParts(); track $index) {
        <span [class]="part.classes">{{ part.text }}</span>
      }
    </p>
  `,
})
export class ExerciseExplanation {
  readonly parts = input.required<ExplanationPart[]>();

  protected readonly styledParts = computed(() => this.parts().map(toStyledPart));

  private readonly explanation = viewChild.required<ElementRef<HTMLElement>>('explanation');

  /** Called by the parent on the last question, where there is no "Next question" button. */
  focus(): void {
    this.explanation().nativeElement.focus();
  }
}

function toStyledPart({ text, style }: ExplanationPart) {
  return { text, classes: STYLE_CLASSES[style] };
}
