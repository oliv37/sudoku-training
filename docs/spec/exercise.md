# Exercise screen (shared component)

- Given a date, a series and a move number, it loads the exercise file of that series and starts from that move.
- While loading: at once, a skeleton placed like the exercise (the empty grid, pulsing grey bars for the title, the navigation and the statement, a grey "Show solution" button; "Loading the exercise…" for screen readers), so that the exercise fills it in without an empty flash, also when the date or the series changes.
- If the file cannot be loaded (e.g. offline): the empty grid, "Could not load the exercise", "Check your connection, then try again." and a "Try again" button (a spinner while the file is requested again, the message staying). The file is also requested again on its own when the connection comes back.
- If the file has no such move: the empty grid, "Move not found", "This exercise has no move N." and a "First move" button that shows move 1.

- 9×9 grid with the candidates of the file, only the useful ones (small digits, ADR 0008), underlined digits. The digits of the starting grid in dark blue, those placed since in bright blue; the candidates in dark blue (ADR 0014).
- The candidates eliminated earlier in the solve (`eliminated`): small and grey, with a thin red strike, before and after the solution is shown. The arrows of the solution do not avoid them.
- A cell whose candidates are all drawn (no other digit possible, ADR 0013), the start cell included: each of its candidates on a light grey square, before and after the solution is shown; a red square of the conclusion replaces it once shown.
- **Start cell in green**, **end zone in red**.
- Statement, not a question (the user does not answer it): "A candidate in RxCy leads to a contradiction in the red zone." (when `target.type == "cell"`, the cell instead of "the red zone": "…in RxCy."). The number of steps ("2-STEP CHAIN") is shown under it, then a "Show solution" button.

## Series

- Above the grid: "December 12, 2026 [1] [2]", one link per series of the puzzle (numbered 1 to N; screen readers hear "Series 1"…). A puzzle with a single series shows only the date. The link of the series shown is outlined (`aria-current="true"`).
- Each link leads to the first move of its series on the exercise page, the series shown included; its page gives the URLs. Like any link, it opens in a new tab with a middle click and works before the JavaScript is loaded.
- Fits one line on a phone (wraps under the date if not).

## Navigation between moves

- Under the series: "‹ k ━━━─── N ›", a progress bar filled to k/N between the move number and the count (it slides, except with reduced motion); screen readers hear "Move k of N".
- The ‹ / › buttons and the ← / → keys go to the previous / next move **at any time**, without showing the solution (‹ disabled on the first move, › on the last).
- The two numbers have a fixed width of 2 digits, the most a series has (no shift from 9 to 10, nor from one series to another).
- Changing move shows the new move with its solution hidden, at once; then the screen tells its page the new move number. The exercise page puts it in the URL ([exercise-page.md](exercise-page.md)); the home page keeps its URL.

## Solution

- The user looks for the deduction, then clicks "Show solution": the button disappears, the statement and "N-STEP CHAIN" stay. Nothing is answered or scored; the solution is always the one of `hypothesis`, even when another candidate also leads to a contradiction (`otherAnswers`): the statement says "a candidate".
- Then shows the explanation sentence, built from `target`: "If R1C6 is 8, there is no 6 left in column 5." or "If R8C1 is 9, R8C3 has no candidate left." The start cell and the red zone in the badges of the statement (green; red, dashed for a unit); the eliminated digit in a round green badge, like its circle in the grid; the digit of the contradiction in a red badge. `hint` is not shown.
- A "Next move →" button (it gets the focus) goes to the next move; on the last move, a secondary "⏮ First move" button replaces it, gets the focus and goes back to move 1. After either one, the focus moves to "Show solution" of the new move. On their left, a secondary "Hide solution" button hides it again (the focus moves to "Show solution").
- On a phone, everything must fit without scrolling.

## Step-by-step solution

- On "Show solution", the hypothesis shows alone (step 0: its green circle and its strikes, no arrow), then one step every 0.6 s (all at once if the system asks for reduced motion).
- Under the explanation, like a video player: "▶ ‹ x ━━━─── N ›", grouped in a pill with a border and a light grey background (none for a chain without any forced step). x, the last step drawn (1..N), is a small round badge in the color of its branch, like the badge of its arrow in the grid; at step 0, a green ring on light green without a number, like the start cell and the circle of the hypothesis in the grid. The bar has one part per step: the parts of the steps drawn take the color of their branch.
- The ▶ button ("Replay the steps") plays the animation again from step 0; disabled during the animation; not shown if the system asks for reduced motion.
- The ‹ › arrows are disabled during the animation; then each one hides or shows one step on the grid (from step 0 to the last). Screen readers hear "Step x of y" after each click ("Hypothesis only" at step 0), not during the animation. The ← → keys still change the move.
- The red squares of the conclusion appear only with the last step. No cell is greyed (ADR 0008).
