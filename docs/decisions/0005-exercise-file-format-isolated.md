# 0005 — The exercise file format stays in `exercise-file/`

Status: accepted.

## Context

The exercise files come from a Python export outside this project, with French/English field names (`depart`, `arrivee`, `exos`…). Changing them means changing that tool.

## Decision

The file types and `parseExerciseFile` live in `src/app/exercise/exercise-file/`; the file is read into an English model when it loads. ESLint forbids importing `exercise-file-model` anywhere else.

## Consequences

- The rest of the app only knows the English model (`exercise-model.ts`, `exercise-solution-model.ts`).
- A change in the export format touches one folder.
