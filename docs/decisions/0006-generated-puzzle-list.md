# 0006 — Puzzle list generated from `public/data/`

Status: accepted.

## Context

The pages need to know every puzzle at build time: the dates of `/puzzle/:date` to prerender (0001), the latest puzzle for the home page, and the puzzle links with a thumbnail of the starting grid. Loading every puzzle file for that would ruin performance.

## Decision

`scripts/generate-puzzle-list.mts` reads `public/data/` and writes `src/app/puzzle/puzzle-list.json`: each puzzle (date, title, version, its series and their number of questions, starting grid), newest first. It is run by hand (`pnpm generate-puzzle-list`) when a puzzle is added; the file is committed. The app imports it, so it is bundled: no request. A page loads only the file of the puzzle it shows. The thumbnails are the generic `Grid` drawn with digits only, inline in the prerendered HTML: no image files.

## Consequences

- The script reads the exercise file: a change in its format also touches it, not only `exercise-file/` (0007).
