# Open points

Undecided questions and known gaps. One short entry each; a point that needs more gets its own file here. Remove a point once it is settled (a decision worth keeping becomes an ADR in `docs/decisions/`).

## To decide

- [Single color source and branch contrast](single-color-source.md): the grid colors exist both in Tailwind tokens and in `grid-theme.ts`; white on the 3rd and 4th branch colors is below WCAG AA.
- Blank exercise during a client navigation to another route (e.g. the logo, from an exercise page to the home page): the new `Exercise` has no previous exercise to keep and fetches its file again, so the exercise area stays empty for a few frames (the height is reserved, nothing moves). Not on a first load: the prerendered page already holds the right grid. Options: an empty grid while loading, only during a client navigation; or first check on the deployed site, where the browser caches the files.
- Visual tests: the SVG snapshots (`grid.spec.ts`) compare code, not images, and break on every refactor with no visible change. Options: screenshot comparison (Vitest browser mode + `toMatchScreenshot`, local fonts, references generated in the same environment as the CI), or a one-off before / after comparison for a single migration.

## Not verified

- Not-found page on the static host: an unknown URL has no prerendered file; the host must serve `index.csr.html` (or a 404 page) for it, depending on where the site is deployed.

- Solution diagram checked by eye only (no automatic comparison with the rendering of `renderCard`).
- `otherAnswers`: handled in the code and unit tested on a made-up case, but no exercise file has one yet.
- No AXE audit run yet, no test with a real screen reader (VoiceOver, NVDA), especially the announcements of the `aria-live` region (wrong answer, explanation).
- To test on a real phone (text and grid readability), and in Safari and Firefox.
- Apart from `grid.spec.ts`, no test renders a component (the exercise templates are only checked by the build).
- No test covers the exercise store (wrong answers, solution steps, question and series navigation) nor the URL updates of the pages: checked in the browser only.
