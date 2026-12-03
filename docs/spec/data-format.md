# Data format

The exercises are produced by `python3 sudoku_training.py grille-YYYY-MM-DD.json export` (outside this project), one file per puzzle. To add a puzzle, drop its file in `public/data/`, then run `pnpm generate-puzzle-summaries` (why: ADR 0006) and commit the updated `puzzle-summaries.json`.

## Exercice file

`exercices-YYYY-MM-DD.json`, loaded on demand (never all at once):

```json
{"nom": "2026-11-14", "titre": "November 14 grid", "exos": [ … ]}
```

## A question (`exos[i]`)

Internal coordinates 0..8, `[row, col]`; displayed as `RxCy` (1..9).

| Field            | Content                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------- |
| `coup`           | move number in the grid (1..N), in grid order                                                               |
| `vals`           | 81 values, row by row, 0 = empty cell                                                                       |
| `givens`         | 81 × 0/1: 1 = digit given at the start (the other values were placed by the previous moves)                 |
| `cands`          | candidates of the empty cells: `{"r,c": [1,4,7]}`                                                           |
| `under`          | underlined digits `[r, c, digit]` (candidate with only 2 places in a row, column or box)                    |
| `depart`         | start cell `[r, c]` (green)                                                                                 |
| `reponse`        | the candidate of the start cell to eliminate                                                                |
| `autresReponses` | other accepted candidates (same end zone): `[{"v": 8, "frames": […], "etapes": 8}]`; often empty            |
| `arrivee`        | red zone: `{"type": "unit" \| "cell", "nom": "box 3" \| "R5C9", "chiffre": 6 \| null, "cases": [[r,c], …]}` |
| `texte`          | sentence of the contradiction, e.g. `"No 6 left in box 3"`, `"R5C9 has no candidate left"`                  |
| `frames`         | the solution diagram, see [solution-frames.md](solution-frames.md)                                          |
| `etapes`         | number of steps of the chain                                                                                |
| `piste`          | "What should have caught your eye:" sentence, or `null`                                                     |
