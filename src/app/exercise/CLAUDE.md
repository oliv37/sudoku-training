# Exercise domain

An exercise is the sequence of questions of one puzzle. Vocabulary: a "question" is one item of the exercise; a "step" is one step of a solution chain.

- `Exercise` lays out the screen, connects its presentational children to `ExerciseStore` (`exercise-store/`, one `signalStoreFeature` per concern) and moves the focus.
- `exercise.html` holds every condition that shows or hides a part.

## Layout

The CSS grid on the `Exercise` host places the parts:

- Height: the exercise of the home and puzzle pages fits in `100dvh - header`, with a minimum height (the page scrolls below it). This constraint is local to the home and puzzle pages (`pages/`), not site-wide.
- Phones and portrait tablets: stacked (question navigation, sudoku grid, question).
- `md:landscape:`: side by side. The sudoku grid fills the height on the left; on the right, aligned to the top: question navigation, then the question, candidates and result.

## Grid

- `exercise-grid/exercise-grid-drawing-utils.ts` turns a question and its shown solution into a `GridDrawing`; the elements of the steps not shown yet are `hidden`.
- Reading the solution (frames, branches, involved cells): `exercise-solution/`.
- `exercise-grid-arrows.spec.ts` snapshots the arrows from a question to the grid scene: it proves the placement is still that of `renderCard`. Never regenerate it to make a test pass.
- `exercise-grid-drawing-utils.spec.ts` snapshots the drawing of real questions. Update it only for an intended visual change, after reading the diff: a change in a refactor is a regression.

## Exercice file

The French/English field names (`depart`, `arrivee`, `exos`…) stay in `exercise-file/` (the file types, `getExerciseFileUrl` and `parseExerciseFile`). The rest of the app uses `exercise-model.ts` and `exercise-solution/exercise-solution-model.ts`. Why: `docs/decisions/0005-exercise-file-format-isolated.md`.
