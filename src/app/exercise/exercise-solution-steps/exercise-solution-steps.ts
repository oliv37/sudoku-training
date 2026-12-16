import { Component, computed, input, output } from '@angular/core';
import { SolutionSteps } from '../exercise-store/with-solution-steps-model';

const BUTTON_CLASSES =
  'flex size-8 cursor-pointer items-center justify-center rounded-lg text-navy transition-colors ' +
  'hover:bg-line/40 focus-visible:outline-2 focus-visible:outline-chain ' +
  'disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';

/** "‹ Step x of N › ▶": the buttons wait for the end of the animation. */
@Component({
  selector: 'app-exercise-solution-steps',
  host: {
    role: 'group',
    'aria-label': 'Solution steps',
    class: 'flex items-center font-mono text-sm text-muted',
  },
  templateUrl: './exercise-solution-steps.html',
})
export class ExerciseSolutionSteps {
  readonly solutionSteps = input.required<SolutionSteps>();
  /** The buttons wait, and no step is announced, until the animation is over. */
  readonly animating = input(false);

  readonly previous = output();
  readonly next = output();
  readonly replay = output();

  protected readonly buttonClasses = BUTTON_CLASSES;

  protected readonly announcement = computed(() => {
    if (this.animating()) {
      return '';
    }
    const solutionSteps = this.solutionSteps();
    return `Step ${solutionSteps.currentStepNumber} of ${solutionSteps.stepCount}`;
  });
}
