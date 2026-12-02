---
paths:
  - 'src/**/*.ts'
  - 'src/**/*.html'
  - 'scripts/**'
---

# Code readability (priority)

The code must be easy to understand for a human reading it. Prefer more lines of explicit code over compact or clever code.

- Short functions and methods, each doing one thing, with a name that says what it does or returns.
- Explicit names for variables and parameters (`answer`, `digit`, `question`), no one-letter names, except where the meaning is obvious and conventional: `r` / `c` for row / column on the 9×9 grid, `(m) => m.Home` in a lazy route import.
- No nested ternaries. Use `if` / `else`, early returns, a `switch`, or a small named function. A single, simple ternary is fine.
- Functions returning a boolean: when the cases have different reasons (each deserving its own comment), a series of `if (condition) { return true; }` ending with `return false;`. When the conditions read naturally as one sentence (e.g. `target instanceof Element && target.closest(…) !== null`), a single `return` with `&&` is clearer.
- Break long expressions and conditions into named intermediate variables or helper functions (e.g. `isExpectedAnswer(digit)` rather than a raw comparison inside a bigger condition).
- Avoid dense one-liners (`flatMap` + ternary + spread in one expression…) when a short loop or two steps read better.
- Comments explain _why_ (intent, constraints, non-obvious choices), not what the code already says.
- Functions are named as actions or relations (`boardDrawingOf`, `toCandidateButton`), values as nouns (`greyedCells`). Never use a leading `_` just to avoid a name clash (`_` means private or unused).
- No special value whose meaning must be guessed (e.g. `null` meaning "everything"): group the value with what it depends on (`ShownSolution` = frames + `shownStep`).
