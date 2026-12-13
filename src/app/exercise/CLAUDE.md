# Exercise domain

An exercise is the sequence of questions of one puzzle. Vocabulary: a "question" is one item of the exercise (never "move" in the code, the URLs and the docs of the exercise); a "step" is one step of a solution chain; a "series" is one exercise file of a puzzle, numbered from 1.

- `Exercise` lays out the screen, connects its presentational children to `ExerciseStore` (`exercise-store/`, one `signalStoreFeature` per concern) and moves the focus.
- `exercise.html` decides which children are shown.

## Layout

The CSS grid on the `Exercise` host places the parts:

- Height: the exercise of the home and exercise pages fits in `100dvh - header`, with a minimum height (the page scrolls below it). This constraint is local to these pages (`pages/`), not site-wide.
- Phones and portrait tablets: stacked (title with the series, question navigation, sudoku grid, question).
- `md:landscape:`: side by side. The sudoku grid fills the height on the left; on the right, aligned to the top: title with the series and question navigation, then the question, candidates and result.

## Grid

- `exercise-grid/exercise-grid-drawing-utils.ts` turns a question and its shown solution into a `GridDrawing`; the elements of the steps not shown yet are `hidden`.
- Reading the solution (frames, branches): `exercise-solution/`.
- `exercise-grid-arrows.spec.ts` snapshots the arrows from a question to the grid scene: it was taken with the placement checked against `renderCard` and proves it does not change. Never regenerate it to make a test pass: only when the test data changes, in a commit that does not change the drawing.
- `exercise-grid-drawing-utils.spec.ts` snapshots the drawing of real questions. Update it only for an intended visual change, after reading the diff: a change in a refactor is a regression.

## Exercise file

The exercise file types (`exercise-file-model.ts`), `getExerciseFileUrl` and `parseExerciseFile` stay in `exercise-file/`. The rest of the app uses `exercise-model.ts` and `exercise-solution/exercise-solution-model.ts`. Why: `docs/decisions/0007-exercise-file-format-v2.md`.
