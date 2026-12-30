# Exercise domain

An exercise is the sequence of moves of one puzzle. Vocabulary: a "move" is one item of the exercise, a key moment of the solve (`exercises[i]` in the file, whose field names come from the user's tool); a "step" is one step of a solution chain; a "series" is one exercise file of a puzzle, numbered from 1.

## Layout

- Height: the exercise of the home and exercise pages fits in `100dvh - header`, with a minimum height (the page scrolls below it). This constraint is local to these pages (`pages/`), not site-wide.
- Phones and portrait tablets: a flex column on the `Exercise` host (title with the series, move navigation, sudoku grid, statement).
- `md:landscape:`: a CSS grid, side by side. The sudoku grid fills the height on the left; on the right, aligned to the top: title with the series and move navigation, then the statement and result.

## Grid

- `exercise-grid-arrows.spec.ts` snapshots the arrows from a move to the grid scene: it was taken with the placement checked against `renderCard` and proves it does not change. Never regenerate it to make a test pass: only when the test data changes, in a commit that does not change the drawing.
- `exercise-grid-drawing-utils.spec.ts` snapshots the drawing of real moves. Update it only for an intended visual change, after reading the diff: a change in a refactor is a regression.
