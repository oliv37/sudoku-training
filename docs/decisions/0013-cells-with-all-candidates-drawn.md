# 0013 — The app finds the cells with all their candidates drawn

Status: accepted.

## Context

A move draws only the useful candidates (ADR 0008): the user cannot tell whether a cell has other candidates left. A step that places the last candidate of a cell cannot be checked without knowing it.

## Decision

- The app computes it, the exercise files do not carry it: the tool that writes them records the moves, not deductions, and a list written beside the candidates could contradict them.
- A cell has all its candidates drawn when every digit not placed in its row, column or box, and not in `eliminated` for this cell, is drawn.
- Its candidates are drawn on a grey square, the same square as the red one of the conclusion (one mark, one more tone).

## Consequences

- When `eliminated` leaves out an earlier elimination, the cell looks incomplete although it is complete: the square can be missing, never wrong.
- A cell has no free space for another mark: the candidates, their underline and their circle fill it.
