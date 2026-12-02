# 0003 — A generic board that draws a `BoardDrawing`

Status: accepted.

## Context

Today the board draws the questions and solutions of the exercise; other uses may come later (other exercise types, example boards, a playable board), not decided yet. A board that knows about questions and solutions would have to change for each of them.

## Decision

`Board` knows nothing about exercises, solutions or steps: it draws a `BoardDrawing` (digits, candidates and their marks, zones, arrows). Each caller translates its own data into a drawing (`exercise-board-drawing.ts` for the exercise). ESLint forbids the board from importing the exercise or the pages.

## Consequences

- A new mode reuses the board as is; a new kind of mark, zone or color is a new property or tone of `BoardDrawing`.
- Showing only part of a solution is the caller's job (`hidden` elements).
