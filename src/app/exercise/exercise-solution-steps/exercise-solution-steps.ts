import { Component, computed, input, output } from '@angular/core';
import { SolutionStepNav } from '../exercise-store/with-solution-steps-model';

const ARROW_BUTTON_CLASSES =
  'flex size-10 cursor-pointer items-center justify-center rounded-lg text-navy transition-colors ' +
  'hover:bg-line/40 focus-visible:outline-2 focus-visible:outline-chain ' +
  'disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';

/** "10 steps ‹ 3 ›": the arrows wait for the end of the animation. */
@Component({
  selector: 'app-exercise-solution-steps',
  host: {
    role: 'group',
    'aria-label': 'Solution steps',
    class: 'flex items-center justify-center gap-2 font-mono text-sm text-muted',
  },
  templateUrl: './exercise-solution-steps.html',
})
export class ExerciseSolutionSteps {
  readonly nav = input.required<SolutionStepNav>();
  /** No announcement for each step of the animation, only once it is over. */
  readonly animating = input(false);

  readonly previous = output();
  readonly next = output();

  protected readonly arrowButtonClasses = ARROW_BUTTON_CLASSES;

  protected readonly stepCountLabel = computed(() => getStepCountLabel(this.nav().stepCount));

  protected readonly announcement = computed(() => {
    if (this.animating()) {
      return '';
    }
    return `Step ${this.nav().shownStep} of ${this.nav().stepCount}`;
  });
}

function getStepCountLabel(stepCount: number): string {
  if (stepCount === 1) {
    return '1 step';
  }
  return `${stepCount} steps`;
}
