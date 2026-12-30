---
paths:
  - 'src/**/*.ts'
  - 'src/**/*.html'
  - 'src/styles.css'
---

# UI, accessibility and styling

- Interface texts in English.
- Light theme only, white background. Theme colors and fonts are Tailwind tokens in `src/styles.css`.
- Tailwind utility classes in templates; no per-component CSS files. Use the theme tokens instead of hard-coded values (the SVG grid has its own, see `src/app/grid/CLAUDE.md`).
- Usable on a phone: full-width grid, buttons large enough to tap.
- An icon is an inline SVG in `currentColor`, never a text symbol the font lacks (`⏮`, `→`…): the browser takes it from a fallback font, off-centre and different on each device. Barlow, from Google Fonts, has only the Latin characters.

## Accessibility

- It MUST pass all AXE checks and follow all WCAG AA minimums (focus management, color contrast, ARIA).
- Colored text must keep WCAG AA contrast: use colored backgrounds/borders (badges) rather than green/red text.
- Never put ARIA attributes or roles on an element with `display: contents` (some browsers drop it from the accessibility tree).
- Ids used by `aria-labelledby` (or other ARIA references) are generated once in the component (`hatch-0` in the grid), not written as strings in two places.
