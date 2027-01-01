# 0004 — `renderCard` ported as pure geometry + templates

Status: accepted.

## Context

The reference rendering (`renderCard` in `docs/sudoku-training-modele.html`) builds the SVG elements by hand, imperatively, which does not fit Angular. Its arrow placement is subtle and already right.

## Decision

Pure functions compute the scene; the templates render it with `@for` / `@if` (no `ElementRef`, no imperative DOM). The algorithm is kept as is: same constants, same operations in the same order.

## Consequences

- The arrows snapshot (`grid-arrows-routing-snapshot.spec.ts`) proves the placement is still that of `renderCard`: never regenerate it to make a test pass.
- The candidate frame and the underline differ, neither used by the arrows: the square is 24, from 10.5 above the centre (not 28, centred), and the underline is 12 below the centre (not 13). The candidates of a cell are 27 apart: a 28 square covered the underline of the candidate above, and two frames stacked edge to edge hid it.
- Once everything was ported, the reference file was deleted; it stays in the git history (`git show 4f94b88:docs/sudoku-training-modele.html`). Its theme `THEMES.sky` ("Ciel") is the origin of the grid colors (`grid-theme.ts`, `shared/tone/tone-colors.ts`).
