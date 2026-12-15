import { Component, input, output } from '@angular/core';
import { Grid } from '../../grid/grid';
import { GridDrawing } from '../../grid/grid-model';

@Component({
  selector: 'app-exercise-question-not-found',
  imports: [Grid],
  host: { class: 'contents' },
  templateUrl: './exercise-question-not-found.html',
})
export class ExerciseQuestionNotFound {
  readonly questionNumber = input.required<number>();

  readonly showFirstQuestion = output();

  protected readonly emptyDrawing: GridDrawing = {};
}
