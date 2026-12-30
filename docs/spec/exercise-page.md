# Exercise page (`/puzzle/YYYY-MM-DD/exercise/S/Q`)

- Question Q of the exercise of series S of the puzzle ([exercise.md](exercise.md)), then the links to every puzzle, newest first. One prerendered page per question, so a question can be linked to (e.g. from a pattern page later).
- `/puzzle/YYYY-MM-DD/exercise/S` redirects to question 1.
- Tab title: "December 12, 2026 · Series 2 · Sudoku Training" (the grid and the series, not the question; no series for a puzzle with only one), already in the prerendered page.
- Changing question (‹ ›, ← →, "Next move", "First move", "First question") updates the URL without adding a history entry, and without reloading the page: the question is already shown. Changing series adds one: the browser's back button goes to the previous series or page, never through the questions seen.
- An unknown date, series or question shows the "Page not found" page (tab title "Page not found · Sudoku Training"). `/puzzle/YYYY-MM-DD` alone too, until the play page exists (roadmap).
- Each link leads to question 1 of the first series of its puzzle: the starting grid with its digits only and the date ("December 12, 2026").
- The link of the puzzle shown is outlined (`aria-current="true"`).
