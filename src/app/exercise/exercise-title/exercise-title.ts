import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

const DATE_TITLE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const SERIES_LINK_BASE_CLASSES =
  'flex size-7 items-center justify-center rounded-md border-2 text-xs font-bold text-navy tabular-nums transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain';
const CURRENT_SERIES_CLASSES = 'border-chain bg-chain/8';
const OTHER_SERIES_CLASSES = 'border-line bg-white hover:border-navy';

/** "Month D, YYYY [1] [2]": the date of the puzzle and, if several, a link per series. */
@Component({
  selector: 'app-exercise-title',
  imports: [RouterLink],
  host: { class: 'flex flex-wrap items-center justify-center gap-x-3 gap-y-2' },
  template: `
    <h2 class="text-base font-semibold text-navy md:landscape:text-lg">{{ dateTitle() }}</h2>
    <!-- A single series offers no choice -->
    @if (hasSeveralSeries()) {
      <div role="group" aria-label="Series" class="flex items-center gap-2">
        @for (link of seriesLinks(); track link.seriesNumber) {
          <a
            [routerLink]="link.path"
            [class]="link.classes"
            [attr.aria-label]="link.label"
            [attr.aria-current]="link.ariaCurrent"
          >
            {{ link.seriesNumber }}
          </a>
        }
      </div>
    }
  `,
})
export class ExerciseTitle {
  /** "YYYY-MM-DD". */
  readonly date = input.required<string>();
  readonly seriesNumber = input.required<number>();
  /** The first question of each series: series 1 first. */
  readonly seriesPaths = input.required<string[]>();

  protected readonly dateTitle = computed(() => getDateTitle(this.date()));
  protected readonly hasSeveralSeries = computed(() => this.seriesPaths().length > 1);
  protected readonly seriesLinks = computed(() =>
    this.seriesPaths().map((path, index) => toSeriesLink(path, index + 1, this.seriesNumber())),
  );
}

function getDateTitle(date: string): string {
  return DATE_TITLE_FORMAT.format(new Date(`${date}T00:00:00Z`));
}

function toSeriesLink(path: string, seriesNumber: number, currentSeriesNumber: number) {
  const current = seriesNumber === currentSeriesNumber;
  const stateClasses = current ? CURRENT_SERIES_CLASSES : OTHER_SERIES_CLASSES;
  return {
    seriesNumber,
    path,
    classes: `${SERIES_LINK_BASE_CLASSES} ${stateClasses}`,
    label: `Series ${seriesNumber}`,
    // "true", not "page": the link leads to question 1, not always to the current URL.
    ariaCurrent: current ? 'true' : null,
  };
}
