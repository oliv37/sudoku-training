import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { Exercise } from '../../exercise/exercise';
import { PuzzleLinks } from '../../puzzle/puzzle-links/puzzle-links';
import { findPuzzle, getQuestionPath } from '../../puzzle/puzzle-utils';

@Component({
  selector: 'app-exercise-page',
  imports: [Exercise, PuzzleLinks],
  host: { class: 'block' },
  template: `
    <!-- Fits the viewport minus the header, but at least 30rem: below that the page scrolls -->
    <section
      aria-label="Exercise"
      class="mx-auto flex h-[calc(100dvh-var(--header-height))] min-h-120 w-full max-w-xl flex-col justify-center px-4 py-4 md:landscape:max-w-none md:landscape:pt-8 md:landscape:pb-14"
    >
      <app-exercise
        [date]="date()"
        [seriesNumber]="seriesNumber()"
        [seriesCount]="seriesCount()"
        [questionNumber]="questionNumber()"
        (seriesNumberChange)="showSeries($event)"
        (questionNumberChange)="showQuestionUrl($event)"
        class="min-h-0 shrink"
      />
    </section>

    <app-puzzle-links [currentPuzzleDate]="date()" class="px-4 py-8" />
  `,
})
export class ExercisePage {
  readonly date = input.required<string>();
  readonly seriesNumber = input.required({ transform: numberAttribute });
  readonly questionNumber = input.required({ transform: numberAttribute });

  /** The route guard checked that the puzzle exists. */
  protected readonly seriesCount = computed(() => findPuzzle(this.date())?.series.length ?? 1);

  private readonly router = inject(Router);

  /** The question is already shown: only the URL follows. */
  protected showQuestionUrl(questionNumber: number): void {
    void this.router.navigateByUrl(
      getQuestionPath(this.date(), this.seriesNumber(), questionNumber),
      { replaceUrl: true },
    );
  }

  /** From its first question; same route, so the exercise is not rebuilt. */
  protected showSeries(seriesNumber: number): void {
    void this.router.navigateByUrl(getQuestionPath(this.date(), seriesNumber, 1));
  }
}
