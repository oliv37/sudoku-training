---
paths:
  - 'src/**'
---

# File structure and naming

- Organized by domain, then by subject, then by nature; no type-based folders, no `shared/` unless really needed. File names in kebab-case, without a dotted type suffix (`board.ts`, `board-model.ts`, `exercise-store.ts`); only the Angular CLI files keep their usual names (`app.config.ts`, `main.server.ts`…).
- Every file, folder, class and selector of a domain starts with its name (`exercise…`, `board…`), so a search for it lists the whole domain. A component subfolder has the same name as its files; a sub-subject folder (`exercise-solution/`) prefixes its files with its own name. Names inside the code (`candidateShapes`…) are not prefixed. Exception: the store files go in `store/`, its features named after their function (`with-answer.ts`).
- Types: a `-model.ts` file holds only types, no functions. Every type, internal ones included, goes in the `-model.ts` next to the file that uses it (`x.ts` → `x-model.ts`), never in a computation file.
- Test data shared between spec files goes in `<domain>/testing/<domain>-fixtures.ts`, excluded from the app build (`tsconfig.app.json`).

## Domains

- `src/app/pages/<page>/`: components loaded by a route, each lazy-loaded with `loadComponent`. Pages only load data: `Home` loads one grid file (read into the app model by `parseExerciseFile`) and renders `<app-exercise [exercise]>`.
- `src/app/exercise/`: the sequence of questions of one grid, its layout, its store and the translation of a question into a `BoardDrawing`.
- `src/app/board/`: generic SVG board that draws a `BoardDrawing`, a port of `renderCard`.
