---
paths:
  - 'src/app/**'
---

# Components

- Keep components small, each focused on a single responsibility.
- A parent template reads like the outline of the screen: one small, well-named child component per visible block (e.g. `exercise.html`). A template with several distinct blocks, or over ~30 lines, is the signal to propose a split; a new visible block gets its own child component. Propose the split and the names to the user before coding.
  - Whether a child is shown is decided in the parent template (`@if` around it, `sr-only`, an `aria-live` region that must exist beforehand), with a short comment when the reason is not obvious: a child never hides itself or renders nothing depending on an input. Inside its own template, a child may show or hide its own elements.
  - Children are presentational: inputs/outputs only; the parent connects them to its store. Injecting the parent's store in a child is acceptable only when passing values through several levels would become heavy; ask first.
  - The name says what the block is in its context (`ExerciseNextActions`, not `ExerciseButtons`, which says nothing of what they do).
  - Data a template needs for a list (classes, labels, disabled…) is built in a `computed` that maps each item (e.g. `toCandidateButton`), not by methods called from the template.
- Keep templates simple and avoid complex logic: what a template needs is computed beforehand (store, `computed`, pure functions).
- Inline templates up to ~30 lines; beyond that, a `.html` file next to the component (paths relative to the TS file).
