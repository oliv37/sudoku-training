# Open points

Undecided questions and known gaps. One short entry each; a point that needs more gets its own file here. Remove a point once it is settled (a decision worth keeping becomes an ADR in `docs/decisions/`).

## To decide

- [Single color source and branch contrast](single-color-source.md): the grid colors exist both in Tailwind tokens and in `grid-theme.ts`; white on the 3rd and 4th branch colors is below WCAG AA.
- Visual tests: the SVG snapshots (`grid.spec.ts`) compare code, not images, and break on every refactor with no visible change. Options: screenshot comparison (Vitest browser mode + `toMatchScreenshot`, local fonts, references generated in the same environment as the CI), or a one-off before / after comparison for a single migration.

## To do

- Naming and comments refactor of the existing code, to follow `.claude/rules/code-readability.md`: rename the `xxxOf` functions (`gridDrawingOf`, `candidatesOf`, …; done in `src/app/grid/`) with a verb (`get…`, `find…`, `to…`), and remove the comments that add nothing. Also add the `-utils` suffix to the existing files of functions (`exercise-grid-drawing.ts`, `exercise-grid-solution-drawing.ts`; done in `src/app/grid/` and for the other exercise files), `.claude/rules/file-structure.md`. In `exercise-grid-drawing.spec.ts`, also rename the mark labels `struck` / `circled` / `framed` to `strike` / `circle` / `frame`, like the `DrawnCandidate` properties; the snapshot diff must show only these words.

## Not verified

- Not-found page on the static host: an unknown URL has no prerendered file; the host must serve `index.csr.html` (or a 404 page) for it, depending on where the site is deployed.

- Solution diagram checked by eye only (no automatic comparison with the rendering of `renderCard`).
- `autresReponses`: handled in the code but never tested (the November 14 puzzle has none).
- No AXE audit run yet, no test with a real screen reader (VoiceOver, NVDA), especially the verdict announcement (`aria-live` region).
- To test on a real phone (text and grid readability), and in Safari and Firefox.
- Apart from `grid.spec.ts`, no test renders a component (the exercise templates are only checked by the build).
