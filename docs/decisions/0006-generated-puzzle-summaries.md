# 0006 — Puzzle summaries generated from `public/data/`

Status: accepted.

## Context

The pages need to know every puzzle at build time: the dates of `/puzzle/:date` to prerender (0001), the latest puzzle for the home page, and the puzzle links with a thumbnail of the first move. Loading every puzzle file (13 to 80 KB each) for that would ruin performance, and the files come as is from the Python export.

## Decision

`scripts/generate-puzzle-summaries.mts` reads `public/data/` and writes `src/app/puzzle/puzzle-summary/puzzle-summaries.json`: a summary of each puzzle (date, title, number of moves, digits of the first move), newest first. It is run by hand (`pnpm generate-puzzle-summaries`) when a puzzle is added; the file is committed. The app imports it, so it is bundled: no request. A page loads only the file of the puzzle it shows. The thumbnails are the generic `Board` drawn with digits only, inline in the prerendered HTML: no image files.

## Consequences

- Adding a puzzle: drop its file in `public/data/`, run `pnpm generate-puzzle-summaries`, commit the summaries.
- The script reads the French fields of the puzzle file (`exos`, `vals`): a change in the export format also touches it, not only `exercise-file/` (0005).
