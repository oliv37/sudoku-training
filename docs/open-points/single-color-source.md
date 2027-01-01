# Single color source and branch contrast

## Single source

The green and red exist as Tailwind tokens (`src/styles.css`) and in `TONE_COLORS` (`shared/tone/tone-colors.ts`); the numbered step dots get the grid's hex colors (`TONE_COLORS`).

Goal: one source, the `@theme` tokens of `src/styles.css` (adding the grid's own colors there). Options:

- Tailwind classes in the SVG templates (`fill-hyp`, a tone → full class table, never `` `fill-${tone}` ``).
- Keep `THEME` / `TONE_COLORS` with `var(--color-…)` values applied through `[style.fill]`.

## Contrast (to decide at the same time)

White text on the 3rd and 4th branch colors (orange `#e07800`, teal `#0f9aa0`) is below the WCAG AA threshold: numbered step dots and grid badges. Darken these colors or not, which moves away from the colors of the reference renderer `renderCard`.
