import { Component } from '@angular/core';
import { Grid } from '../../grid/grid';
import { GridDrawing } from '../../grid/grid-model';

/** Placed like the exercise in the `Exercise` grid: the content then fills it in without moving. */
@Component({
  selector: 'app-exercise-skeleton',
  imports: [Grid],
  // No ARIA on the host: `display: contents`.
  host: { class: 'contents' },
  templateUrl: './exercise-skeleton.html',
})
export class ExerciseSkeleton {
  protected readonly emptyDrawing: GridDrawing = {};

  protected readonly candidateNumbers = [1, 2, 3];
}
