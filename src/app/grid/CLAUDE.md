# Grid domain

Generic SVG grid: it draws a `GridDrawing` and knows nothing about exercises, solutions or steps, nor do its tests. Why: `docs/decisions/0003-generic-grid.md`.

- Inputs: `drawing` (digits, candidates and their marks, zones, arrows) and `label`. A new kind of mark, zone or color is a new property or tone of `GridDrawing`, not a new input.
- An element with `hidden` keeps its place (still an obstacle for the arrows) but is not drawn.
- `Grid` has no store: it holds no state.

## Geometry

- Pure functions (`grid-coordinates/`, `grid-scene/`, the `-utils.ts` files of `grid-arrows/`) compute the scene; the templates render it with `@for` / `@if`. No `ElementRef`, no imperative DOM.
- It is a port of `renderCard` (`docs/decisions/0004-declarative-port-of-render-card.md`): keep the same constants and the same operations in the same order. The arrows snapshot checks it (see `src/app/exercise/CLAUDE.md`).

## SVG layers

- `grid.html` lists the layers in drawing order (later elements are painted on top), one presentational component per layer.
- SVG has no `z-index`, and `mix-blend-mode` is not reliable everywhere: a background goes in a layer drawn before what it must leave visible, even if its outline is a later layer (`GridZoneBackgrounds` under the grid lines, `GridZoneOutlines` over them).
- A custom element is not drawn inside an `<svg>`: a layer is an attribute selector on a `<g>` (`g[appGridLines]`, allowed by ESLint in `src/app/grid/` only).
- A layer template prefixes its top-level elements with `svg:`; otherwise Angular creates HTML elements, silently not drawn.

## Colors and tests

- Colors: `THEME` and the named tones `TONE_COLORS` / `TONE_BACKGROUND_COLORS` in `grid-theme.ts`, not the Tailwind tokens.
- `grid.spec.ts` snapshots the SVG of a drawing that uses every kind of element (DOM order, so painting order too). Update it only for an intended visual change, after reading the diff: a change in a refactor is a regression.
