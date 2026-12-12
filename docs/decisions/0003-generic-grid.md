# 0003 — A generic grid that draws a `GridDrawing`

Status: accepted.

## Context

Today the grid draws the questions and solutions of the exercise; other uses may come later (other exercise types, example grids, a playable grid), not decided yet. A grid that knows about questions and solutions would have to change for each of them.

## Decision

`Grid` knows nothing about exercises, solutions or steps: it draws a `GridDrawing` (digits, candidates and their marks, zones, arrows). Each caller translates its own data into a drawing (`exercise-grid-drawing-utils.ts` for the exercise). ESLint forbids the grid from importing the exercise or the pages.

## Consequences

- A new mode reuses the grid as is; a new kind of mark, zone or color is a new property or tone of `GridDrawing`.
- Showing only part of a solution is the caller's job (`hidden` elements).
