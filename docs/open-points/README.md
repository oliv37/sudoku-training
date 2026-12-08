# Open points

Undecided questions and known gaps. One short entry each; a point that needs more gets its own file here. Remove a point once it is settled (a decision worth keeping becomes an ADR in `docs/decisions/`).

## To decide

- [Single color source and branch contrast](single-color-source.md): the board colors exist both in Tailwind tokens and in `grid-theme.ts`; white on the 3rd and 4th branch colors is below WCAG AA.
- Visual tests: the SVG snapshots (`board.spec.ts`) compare code, not images, and break on every refactor with no visible change. Options: screenshot comparison (Vitest browser mode + `toMatchScreenshot`, local fonts, references generated in the same environment as the CI), or a one-off before / after comparison for a single migration.

## To do

- Naming and comments refactor of the existing code, to follow `.claude/rules/code-readability.md`: rename the `xxxOf` functions (`boardDrawingOf`, `gridSceneOf`, `arrowsSceneOf`, `candidatesOf`, …) with a verb (`get…`, `find…`, `to…`), and remove the comments that add nothing. Also add the `-utils` suffix to the existing files of functions (`grid-cells.ts`, `exercise-cells.ts`, `grid-coordinates.ts`, `grid-scene.ts`, `exercise-file.ts`, …), `.claude/rules/file-structure.md`.
- Vocabulary: in English, "puzzle" is the problem to solve and "grid" the visual part. "Grid" no longer means a puzzle in the code and docs (except in ADRs, which are not edited, and in the `titre` of the exercise files); still to rename: `Board` to `Grid` (the rest of `src/app/board/` is already in `src/app/grid/`), then `exercise-board/` to `exercise-grid/`, then the ADRs.

## Not verified

- Not-found page on the static host: an unknown URL has no prerendered file; the host must serve `index.csr.html` (or a 404 page) for it, depending on where the site is deployed.

- Solution diagram checked by eye only (no automatic comparison with the rendering of `renderCard`).
- `autresReponses`: handled in the code but never tested (the November 14 puzzle has none).
- No AXE audit run yet, no test with a real screen reader (VoiceOver, NVDA), especially the verdict announcement (`aria-live` region).
- To test on a real phone (text and board readability), and in Safari and Firefox.
- Apart from `board.spec.ts`, no test renders a component (the exercise templates are only checked by the build).
