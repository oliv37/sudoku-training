# 0007 — Exercise file format: English, only what the exercise needs

Status: accepted.

## Context

The first exercise files came from a Python export with French/English field names and fields the app recomputed or did not use (`titre`, `etapes`, `texte`, `givens`…). The user now builds the exercises with a tool in Claude Cowork and could redefine the format. The roadmap adds series: a puzzle can have several series of exercises.

## Decision

- One file per series: `public/data/puzzle/YYYY-MM-DD/vX_Y/exercises-YYYY-MM-DD-S.json` (S = series number, from 1). The old `exercices-YYYY-MM-DD.json` files are deleted, not converted: the data starts again from the December 12, 2026 puzzle.
- English field names, only the data of the exercise: [docs/spec/data-format.md](../spec/data-format.md). What the app can compute (title, contradiction sentence, number of steps, red zone cells) is not in the file; nor is anything about rendering (colors, sentences).
- The hypothesis and the forced steps are separate fields (`hypothesis`, `steps`); the contradiction is no longer a frame, the app builds it from `target`.
- Each other answer has its own chain (`otherAnswers[i]`: `hypothesis` + `steps`) and empties the same red zone (`target` of the question).
- The format is defined outside this project, so it stays isolated: the file types and `parseExerciseFile` live in `src/app/exercise/exercise-file/`, and the file is read into the app model when it loads. ESLint forbids importing `exercise-file-model` anywhere else.

## Consequences

- The rest of the app only knows its own model (`exercise-model.ts`, `exercise-solution-model.ts`): a change in the format touches `exercise-file/` and `scripts/generate-puzzle-list.mts` (0006) only.
- The specs that imported an old file use the December 12 file; their snapshots change once, checked by hand.
- `grid` is the true starting grid: the thumbnails of the puzzle links no longer show a mid-solve state.
- No reason (naked / hidden single) on a step anymore: see 0008.
