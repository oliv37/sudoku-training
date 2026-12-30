import { Component, computed, input, output, signal } from '@angular/core';
import { Grid } from '../../grid/grid';
import { GridDrawing } from '../../grid/grid-model';
import { Button } from '../../shared/button/button';

/** Offline, a retry fails at once: without it, the spinner would only flash. */
const MINIMUM_SPINNER_DURATION_MS = 500;

@Component({
  selector: 'app-exercise-load-error',
  imports: [Grid, Button],
  host: { class: 'contents' },
  templateUrl: './exercise-load-error.html',
})
export class ExerciseLoadError {
  readonly isLoading = input(false);

  readonly retryLoad = output();

  protected readonly emptyDrawing: GridDrawing = {};

  private readonly wasJustClicked = signal(false);

  protected readonly isSpinnerShown = computed(() => this.isLoading() || this.wasJustClicked());

  protected retryLoadWithSpinner(): void {
    this.wasJustClicked.set(true);
    setTimeout(() => this.wasJustClicked.set(false), MINIMUM_SPINNER_DURATION_MS);
    this.retryLoad.emit();
  }
}
