---
paths:
  - 'src/**/*.ts'
  - 'src/**/*.html'
  - 'scripts/**'
---

# Code readability (priority)

The code must be easy to understand for a human reading it. Prefer more lines of explicit code over compact or clever code.

- Short functions and methods, each doing one thing, with a name that says what it does or returns.
- Explicit names for variables and parameters (`answer`, `digit`, `question`), no one-letter names, except where the meaning is obvious and conventional: `r` / `c` for row / column on the 9×9 grid, `(m) => m.HomePage` in a lazy route import.
- No nested ternaries. Use `if` / `else`, early returns, a `switch`, or a small named function. A single, simple ternary is fine.
- Functions returning a boolean: when the cases have different reasons (each deserving its own comment), a series of `if (condition) { return true; }` ending with `return false;`. When the conditions read naturally as one sentence (e.g. `target instanceof Element && target.closest(…) !== null`), a single `return` with `&&` is clearer.
- Break long expressions and conditions into named intermediate variables or helper functions (e.g. `isExpectedAnswer(digit)` rather than a raw comparison inside a bigger condition).
- Avoid dense one-liners (`flatMap` + ternary + spread in one expression…) when a short loop or two steps read better.
- Comments ONLY when they really add something the code cannot say (e.g. a data format that cannot be guessed: `initDigits` = 81 digits row by row, 0 = empty cell). No comment by default: no doc comment that restates a name, a signature or a template, no explanation of an ordinary choice. One line at most. Do not copy the style of the existing long comments.
- A value in a comment is shown by its generic format (`YYYY-MM-DD`, `RxCy`, `‹ Step x of N ›`), not by data of a real puzzle; add one example in parentheses only when the format is not obvious (`<unit> (e.g. column 5)`).
- Function and method names start with a verb that says what they do:
  - `get…` returns a piece of information or a computed value that always exists (`getCellCenter`);
  - `find…` searches and may find nothing (`findPuzzle`); a result that may be `null` is not enough;
  - `to…` gives the same thing in another form, typically in a `map` (`toCandidateButton`);
  - `is…` / `has…` return a boolean (`isExpectedAnswer`);
  - another action verb when it is more precise (`readPuzzle`, `placeArrow`, `chooseControlPoint`).
  - Not `xxxOf` (`puzzleOf`, `gridDrawingOf`).
- Naming consistency: a number that identifies something is `xxxNumber` (`seriesNumber`, `questionNumber`, `shownStepNumber`), a total is `xxxCount`; a method or flag names what it acts on (`chooseAnswer`, `showNextQuestion`, `hasNextQuestion`). When renaming, rename all the siblings the same way, or none.
- Values are named as nouns that say exactly what they hold (`greyedCells`, `markedCandidates` rather than `marks`). Never use a leading `_` just to avoid a name clash (`_` means private or unused).
- No special value whose meaning must be guessed (e.g. `null` meaning "everything"): group the value with what it depends on (`ShownSolution` = frames + `shownStepNumber`).
