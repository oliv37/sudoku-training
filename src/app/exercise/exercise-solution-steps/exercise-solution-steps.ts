import { Component, computed, input, output } from '@angular/core';
import { TONE_BACKGROUND_COLORS, TONE_COLORS } from '../../shared/tone/tone-colors';
import { SolutionSteps } from '../exercise-store/with-solution-steps-model';

const BUTTON_CLASSES =
  'flex size-7 cursor-pointer items-center justify-center rounded-full text-navy transition-colors ' +
  'hover:bg-line/60 focus-visible:outline-2 focus-visible:outline-chain ' +
  'disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';

/** "▶ ‹ (x) ━━━─── N ›": the buttons wait for the end of the animation. */
@Component({
  selector: 'app-exercise-solution-steps',
  host: {
    role: 'group',
    'aria-label': 'Solution steps',
    class:
      'mx-auto flex w-fit items-center gap-0.5 rounded-full border-[1.5px] border-line bg-line/25 ' +
      'px-1 py-0.5 font-mono text-xs text-muted',
  },
  templateUrl: './exercise-solution-steps.html',
})
export class ExerciseSolutionSteps {
  readonly solutionSteps = input.required<SolutionSteps>();
  /** No announcement for each step of the animation, only once it is over. */
  readonly animating = input(false);
  /** False if the system asks for reduced motion: nothing to replay. */
  readonly canAnimateSteps = input(true);

  readonly previous = output();
  readonly next = output();
  readonly replay = output();

  protected readonly buttonClasses = BUTTON_CLASSES;

  /** Width reserved for the step count, so 9 → 10 does not shift the bar. */
  protected readonly stepNumberWidth = computed(
    () => String(this.solutionSteps().stepCount).length,
  );
  protected readonly barSegments = computed(() => {
    const solutionSteps = this.solutionSteps();
    return solutionSteps.stepColors.map((stepColor, index) =>
      toBarSegment(stepColor, index + 1, solutionSteps.currentStepNumber),
    );
  });

  /** Step 0 (the hypothesis alone): a green ring on light green without a number, like the grid. */
  protected readonly stepBadge = computed(() => {
    const { currentStepNumber, stepColors } = this.solutionSteps();
    if (currentStepNumber === 0) {
      return {
        text: '',
        backgroundColor: TONE_BACKGROUND_COLORS.green,
        borderColor: TONE_COLORS.green,
      };
    }
    const stepColor = stepColors[currentStepNumber - 1];
    return { text: String(currentStepNumber), backgroundColor: stepColor, borderColor: stepColor };
  });

  protected readonly announcement = computed(() => {
    if (this.animating()) {
      return '';
    }
    const solutionSteps = this.solutionSteps();
    if (solutionSteps.currentStepNumber === 0) {
      return 'Hypothesis only';
    }
    return `Step ${solutionSteps.currentStepNumber} of ${solutionSteps.stepCount}`;
  });
}

function toBarSegment(stepColor: string, stepNumber: number, currentStepNumber: number) {
  if (stepNumber <= currentStepNumber) {
    return { color: stepColor };
  }
  return { color: 'transparent' };
}
