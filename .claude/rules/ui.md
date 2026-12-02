---
paths:
  - 'src/**/*.ts'
  - 'src/**/*.html'
  - 'src/styles.css'
---

# UI, accessibility and styling

- Interface texts in English.
- Light theme only, white background. Theme colors and fonts are Tailwind tokens in `src/styles.css` (`navy`, `hyp` green, `bad` red, `chain` blue; Barlow / Barlow Condensed / IBM Plex Mono from Google Fonts).
- Tailwind utility classes in templates; no per-component CSS files. Use the theme tokens instead of hard-coded values (the SVG board has its own, see `src/app/board/CLAUDE.md`).
- Header height is the CSS variable `--header-height`.
- Logo: `public/sudoku-training-logo.svg`.
- Usable on a phone: full-width board, candidate buttons large enough.

## Accessibility

- It MUST pass all AXE checks and follow all WCAG AA minimums (focus management, color contrast, ARIA).
- Colored text must keep WCAG AA contrast: use colored backgrounds/borders (badges) rather than green/red text.
- Never put ARIA attributes or roles on an element with `display: contents` (some browsers drop it from the accessibility tree).
- Ids used by `aria-labelledby` (or other ARIA references) are generated once in the component (`exercise-question-0`), not written as strings in two places.
