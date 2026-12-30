import { Component, computed, input } from '@angular/core';
import { ExplanationPart, ExplanationStyle } from './exercise-explanation-model';

const BADGE_CLASSES = 'whitespace-nowrap rounded-md border-2 px-1.5 font-semibold';

const DIGIT_BADGE_CLASSES = 'whitespace-nowrap border-2 px-1.5 font-bold text-navy';

/** The same badges as in the statement; the digits like their marks in the grid. */
const STYLE_CLASSES: Record<ExplanationStyle, string> = {
  plain: '',
  'eliminated-digit': `${DIGIT_BADGE_CLASSES} rounded-full border-hyp bg-hyp-bg`,
  'contradiction-digit': `${DIGIT_BADGE_CLASSES} rounded-md border-bad bg-bad-bg`,
  'start-cell': `${BADGE_CLASSES} border-hyp bg-hyp-bg`,
  'red-unit': `${BADGE_CLASSES} border-dashed border-bad bg-bad-bg`,
  'red-cell': `${BADGE_CLASSES} border-bad bg-bad-bg`,
};

@Component({
  selector: 'app-exercise-explanation',
  host: { class: 'block' },
  template: `
    <p
      class="text-center text-base leading-relaxed md:landscape:text-xl md:landscape:leading-relaxed"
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
}

function toStyledPart({ text, style }: ExplanationPart) {
  return { text, classes: STYLE_CLASSES[style] };
}
