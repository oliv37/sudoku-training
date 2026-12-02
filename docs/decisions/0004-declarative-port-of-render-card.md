# 0004 — `renderCard` ported as pure geometry + templates

Status: accepted.

## Context

The reference rendering (`renderCard` in `docs/sudoku-training-modele.html`) builds the SVG elements by hand, imperatively, which does not fit Angular. Its arrow placement is subtle and already right.

## Decision

Pure functions compute the scene; the templates render it with `@for` / `@if` (no `ElementRef`, no imperative DOM). The algorithm is kept as is: same constants, same operations in the same order.

## Consequences

- The arrows snapshot (`exercise-board-arrows.spec.ts`) proves the placement is still that of `renderCard`: never regenerate it to make a test pass.
- Once everything was ported, the reference file was deleted; it stays in the git history (`git show 4f94b88:docs/sudoku-training-modele.html`). Its theme `THEMES.sky` ("Ciel") is the origin of the board colors (`board-theme.ts`).
