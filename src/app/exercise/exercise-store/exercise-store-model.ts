import { Signal } from '@angular/core';

export interface ExerciseInputs {
  date: Signal<string>;
  seriesNumber: Signal<number>;
  questionNumber: Signal<number>;
}
