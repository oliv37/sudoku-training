---
paths:
  - 'src/**'
---

# File structure and naming

- Organized by domain, then by subject, then by nature; no type-based folders. File names in kebab-case, without a dotted type suffix (`grid.ts`, `grid-model.ts`, `exercise-store.ts`); only the Angular CLI files keep their usual names (`app.config.ts`, `main.server.ts`…). A file that holds only functions (and constants), not a component, ends with `-utils.ts` (`puzzle-utils.ts`, its tests `puzzle-utils.spec.ts`), so it is not mistaken for a component.
- Every file, folder, class and selector of a domain starts with its name (`exercise…`, `grid…`), so a search for it lists the whole domain. A component subfolder has the same name as its files; a sub-subject folder (`exercise-solution/`) prefixes its files with its own name. Names inside the code (`toCandidateShapes`…) are not prefixed. Exception: in the store folder (`exercise-store/`), the features are named after their function (`with-move.ts`).
- Types: a type used in one file only stays in that file, named (not exported) or inferred (e.g. what a `toXxx` function returns for its template). A type used by several files goes in the `-model.ts` next to the file that defines its subject (`x.ts` / `x-utils.ts` → `x-model.ts`); a `-model.ts` file holds only types, no functions.
- Exception at the application level (`src/app/app-*.ts`, next to `app.config.ts`, e.g. `app-chunk-reload.ts`): one file per subject, with its types and functions, no `-utils` / `-model` split.
- Test data shared between spec files goes in `<domain>/<domain>-testing/<domain>-fixtures.ts`, excluded from the app build (`tsconfig.app.json`).

## Domains

- `src/app/pages/<name>-page/`: components loaded by a route (`HomePage`, `ExercisePage`, `NotFoundPage`), each lazy-loaded with `loadComponent`; named after the domain they show, not their URL (later `PlayPage`, `ReplayPage`), with no `Puzzle` prefix, as for the domains. A page chooses what to show and what to do with the events of its components (e.g. put the move number in the URL). `HomePage` and `ExercisePage` duplicate their code on purpose: the home page will change.
- `src/app/puzzle/`: what is known about the puzzles without loading their files (`puzzle-list.json`) and the links to them.
- `src/app/exercise/`: the sequence of moves of one puzzle, its layout, its store and the translation of a move into a `GridDrawing`.
- `src/app/data/`: what concerns every data file of `public/data/` whatever its domain: the HTTP cache that keeps them for the whole visit (ADR 0009), and their preload (ADR 0011).
- `src/app/grid/`: generic SVG grid that draws a `GridDrawing`, a port of `renderCard`.
- `src/app/shared/`: not a domain, only the small interface pieces with no domain logic used by several domains (e.g. the `button[appButton]` directive); never a place for what has no clear domain. One folder per subject (`shared/button/`), its files named after the subject, without a `shared` prefix.
