# Exercise screen (shared component)

- Given a date and a series, it loads their exercise file (`public/data/exercises-YYYY-MM-DD-N.json`) and starts from its first move. While loading: "Loading…" (after 500 ms), or the previous exercise dimmed and disabled when the date or the series changes; if the file cannot be loaded: "Could not load the exercise."

- 9×9 grid with the candidates of the file, only the useful ones (small digits, ADR 0008), underlined digits, placed digits in black.
- The candidates eliminated by the previous moves (`eliminated`): small and grey, with a thin red strike, before and after the answer. The arrows of the solution do not avoid them.
- **Start cell in green**, **end zone in red**.
- Question: "Which candidate of RxCy must be eliminated to empty the red zone?" (when `target.type == "cell"`: "…to leave RxCy without candidates"). The number of steps ("2-STEP CHAIN") is shown under it.
- Under the grid: **one button per candidate** of the start cell (read from `candidates`).

## Navigation between moves

- Above the grid: "‹ YYYY-MM-DD · k / N ›".
- The ‹ / › buttons and the ← / → keys go to the previous / next move **at any time**, without answering (‹ disabled on the first move, › on the last).
- The move number has a fixed width (no shift from 9 to 10).
- Changing move shows the new move in question mode. No move number in the URL for now.

## Answer

- Click on the digit of `hypothesis` or of one of `otherAnswers` → **"Found!"** + solution diagram (the one of the chosen digit), the contradiction sentence, and `hint` if present.
- Click on another candidate → **immediate stop**: **"Lost"**, the clicked button turns red (struck), the right candidate (`hypothesis`) is circled in green, solution diagram of `hypothesis`.
- One answer per move: then the buttons are disabled.

## Result

- Shows the contradiction sentence, built from `target` ("No 6 left in box 3", "R5C9 has no candidate left"), "so RxCy ≠ v" and, only after a wrong answer, `hint`.
- A "Next move →" button (which gets the focus) goes to the next move, or "Last question of this exercise." on the last move; on its left, a secondary "↺ Reset" button puts the move back in question mode to try again.
- Once answered, the question and "N-STEP CHAIN" are visually hidden (kept for screen readers) to make room for the result and the clue; on a phone, everything must fit without scrolling.

## Step-by-step solution

- On answering, the hypothesis shows at once, then one step every 0.6 s (all at once if the system asks for reduced motion).
- Under the result sentence (Found!/Lost) and above the clue: one numbered dot per step (same numbers and branch colors as on the grid). All present from the start, grey while the step is not shown, colored after.
- Once the animation is over, clicking a dot shows only the steps up to that one (the next ones are hidden on the grid and their dots turn grey again).
- The red squares of the conclusion appear only with the last step. No cell is greyed (ADR 0008).
