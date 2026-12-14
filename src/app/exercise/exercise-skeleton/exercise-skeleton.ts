import { Component } from '@angular/core';
import { Grid } from '../../grid/grid';
import { GridDrawing } from '../../grid/grid-model';

@Component({
  selector: 'app-exercise-skeleton',
  imports: [Grid],
  host: { class: 'contents' },
  templateUrl: './exercise-skeleton.html',
})
export class ExerciseSkeleton {
  protected readonly emptyDrawing: GridDrawing = {};

  protected readonly candidateNumbers = [1, 2, 3];
}
