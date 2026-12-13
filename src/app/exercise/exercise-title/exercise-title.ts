import { Component, computed, input, output } from '@angular/core';

const DATE_TITLE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const SERIES_BUTTON_BASE_CLASSES =
  'size-7 cursor-pointer rounded-full border-2 text-xs font-bold text-navy tabular-nums transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain';
const CURRENT_SERIES_CLASSES = 'border-chain bg-chain/8';
const OTHER_SERIES_CLASSES = 'border-line bg-white hover:border-navy';

/** "Month D, YYYY · Series [1] [2]": the date of the puzzle and, if several, a button per series. */
@Component({
  selector: 'app-exercise-title',
  host: { class: 'flex flex-wrap items-center justify-center gap-x-3 gap-y-2' },
  template: `
    <h2 class="text-base font-semibold text-navy md:landscape:text-lg">{{ dateTitle() }}</h2>
    <!-- A single series offers no choice -->
    @if (seriesCount() > 1) {
      <div role="group" aria-label="Series" class="flex items-center gap-2">
        <span aria-hidden="true" class="text-muted">· Series</span>
        @for (button of seriesButtons(); track button.seriesNumber) {
          <button
            type="button"
            [class]="button.classes"
            [attr.aria-label]="button.label"
            [attr.aria-current]="button.ariaCurrent"
            (click)="choose(button.seriesNumber)"
          >
            {{ button.seriesNumber }}
          </button>
        }
      </div>
    }
  `,
})
export class ExerciseTitle {
  /** "YYYY-MM-DD". */
  readonly date = input.required<string>();
  readonly seriesNumber = input.required<number>();
  /** The series are numbered 1 to `seriesCount`. */
  readonly seriesCount = input.required<number>();

  readonly seriesNumberChange = output<number>();

  protected readonly dateTitle = computed(() => getDateTitle(this.date()));

  protected readonly seriesButtons = computed(() =>
    getSeriesNumbers(this.seriesCount()).map((seriesNumber) =>
      toSeriesButton(seriesNumber, this.seriesNumber()),
    ),
  );

  /** The series shown is already there. */
  protected choose(seriesNumber: number): void {
    if (seriesNumber === this.seriesNumber()) {
      return;
    }
    this.seriesNumberChange.emit(seriesNumber);
  }
}

function getDateTitle(date: string): string {
  return DATE_TITLE_FORMAT.format(new Date(`${date}T00:00:00Z`));
}

function getSeriesNumbers(seriesCount: number): number[] {
  const seriesNumbers: number[] = [];
  for (let seriesNumber = 1; seriesNumber <= seriesCount; seriesNumber++) {
    seriesNumbers.push(seriesNumber);
  }
  return seriesNumbers;
}

function toSeriesButton(seriesNumber: number, currentSeriesNumber: number) {
  const current = seriesNumber === currentSeriesNumber;
  const stateClasses = current ? CURRENT_SERIES_CLASSES : OTHER_SERIES_CLASSES;
  return {
    seriesNumber,
    classes: `${SERIES_BUTTON_BASE_CLASSES} ${stateClasses}`,
    label: `Series ${seriesNumber}`,
    ariaCurrent: current ? 'true' : null,
  };
}
