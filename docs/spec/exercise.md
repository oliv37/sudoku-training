# Exercise screen (shared component)

- Given a date, a series and a question number, it loads the exercise file of that series and starts from that question.
- While loading: at once, a skeleton placed like the exercise (the empty grid, pulsing grey bars for the title, the navigation and the question, three grey candidate squares; "Loading the exercise…" for screen readers), so that the exercise fills it in without an empty flash, also when the date or the series changes.
- If the file cannot be loaded (e.g. offline): the empty grid, "Could not load the exercise", "Check your connection, then try again." and a "Try again" button (a spinner while the file is requested again, the message staying). The file is also requested again on its own when the connection comes back.
- If the file has no such question: the empty grid, "Question not found", "This exercise has no question N." and a "First question" button that shows question 1.

- 9×9 grid with the candidates of the file, only the useful ones (small digits, ADR 0008), underlined digits, placed digits in black.
- The candidates eliminated earlier in the solve (`eliminated`): small and grey, with a thin red strike, before and after the answer. The arrows of the solution do not avoid them.
- **Start cell in green**, **end zone in red**.
- Question: "Which candidate in RxCy leads to a contradiction in the red zone?" (when `target.type == "cell"`, the cell instead of "the red zone": "…in RxCy?"). The number of steps ("2-STEP CHAIN") is shown under it.
- Under the grid: **one button per candidate** of the start cell (read from `candidates`).

## Series

- Above the grid: "December 12, 2026 [1] [2]", one link per series of the puzzle (numbered 1 to N; screen readers hear "Series 1"…). A puzzle with a single series shows only the date. The link of the series shown is outlined (`aria-current="true"`).
- Each link leads to the first question of its series on the exercise page, the series shown included; its page gives the URLs. Like any link, it opens in a new tab with a middle click and works before the JavaScript is loaded.
- Fits one line on a phone (wraps under the date if not).

## Navigation between questions

- Under the series: "‹ k ━━━─── N ›", a progress bar filled to k/N between the question number and the count (it slides, except with reduced motion); screen readers hear "Question k of N".
- The ‹ / › buttons and the ← / → keys go to the previous / next question **at any time**, without answering (‹ disabled on the first question, › on the last).
- The two numbers have a fixed width of 2 digits, the most a series has (no shift from 9 to 10, nor from one series to another).
- Changing question shows the new question unanswered, at once; then the screen tells its page the new question number. The exercise page puts it in the URL ([exercise-page.md](exercise-page.md)); the home page keeps its URL.

## Answer

- Click on the digit of `hypothesis` or of one of `otherAnswers` → solution diagram (the one of the chosen digit) and the explanation sentence; all the buttons are then disabled.
- Click on another candidate → its button turns grey with its digit struck (not red: red is the target zone), and disabled; nothing else shows (no solution). The user keeps looking: no way to give up, at worst they click every button. The focus moves to the next enabled candidate, and screen readers hear "N is wrong, keep looking."

## Result

- Shows only the explanation sentence, built from `target`: "If R1C6 is 8, there is no 6 left in column 5." or "If R8C1 is 9, R8C3 has no candidate left." The digits are in bold, the red zone and the start cell in the badges of the question (red, dashed for a unit; green). No "Found!", and `hint` is not shown.
- A "Next question →" button (it gets the focus) goes to the next question; on the last question, a secondary "⏮ First question" button replaces it, gets the focus and goes back to question 1. After either one, the focus moves to the first candidate of the new question. On their left, a secondary "↺ Reset" button puts the question back unanswered to try again.
- Once found, the question and "N-STEP CHAIN" are visually hidden (kept for screen readers) to make room for the result; on a phone, everything must fit without scrolling.

## Step-by-step solution

- On answering, the hypothesis and step 1 show at once, then one step every 0.6 s (all at once for a single step, or if the system asks for reduced motion).
- Under the explanation, like a video player: "▶ ‹ x ━━━─── N ›", grouped in a pill with a border and a light grey background (none for a chain without any forced step). x, the last step drawn (1..N), is a small round badge in the color of its branch, like the badge of its arrow in the grid. The bar has one part per step: the parts of the steps drawn take the color of their branch.
- The ▶ button ("Replay the steps") plays the animation again from step 1; disabled during the animation and for a single step; not shown if the system asks for reduced motion.
- The ‹ › arrows are disabled during the animation; then each one hides or shows one step on the grid (from step 1 to the last). Screen readers hear "Step x of y" after each click, not during the animation. The ← → keys still change the question.
- The red squares of the conclusion appear only with the last step. No cell is greyed (ADR 0008).
