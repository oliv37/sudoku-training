import { CanMatchFn } from '@angular/router';
import { findPuzzle } from '../../puzzle/puzzle-utils';

/** `puzzle/:date/exercise/:seriesNumber/:questionNumber`: an unknown one falls through to the not-found route. */
export const canMatchExercise: CanMatchFn = (_route, segments) => {
  const date = segments[1].path;
  const seriesNumber = segments[3].path;
  const questionNumber = segments[4].path;
  const puzzle = findPuzzle(date);
  if (puzzle === undefined) {
    return false;
  }
  // Compared as text: "01" is neither a series nor a question.
  const series = puzzle.series.find(({ number }) => String(number) === seriesNumber);
  if (series === undefined) {
    return false;
  }
  return getQuestionNumbers(series.questionCount).includes(questionNumber);
};

/** "1" to the question count. */
function getQuestionNumbers(questionCount: number): string[] {
  const questionNumbers: string[] = [];
  for (let questionNumber = 1; questionNumber <= questionCount; questionNumber++) {
    questionNumbers.push(String(questionNumber));
  }
  return questionNumbers;
}
