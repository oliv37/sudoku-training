import { Component, input, output } from '@angular/core';
import { Grid } from '../../grid/grid';
import { GridDrawing } from '../../grid/grid-model';

@Component({
  selector: 'app-exercise-move-not-found',
  imports: [Grid],
  host: { class: 'contents' },
  templateUrl: './exercise-move-not-found.html',
})
export class ExerciseMoveNotFound {
  readonly moveNumber = input.required<number>();

  readonly showFirstMove = output();

  protected readonly emptyDrawing: GridDrawing = {};
}
