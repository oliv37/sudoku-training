# Data format

The exercises are produced by the user's tool in Claude Cowork (outside this project), one file per series of a puzzle. To add a puzzle, drop all its files in `public/data/puzzle/YYYY-MM-DD/v1_0/`, then run `pnpm generate-puzzle-list` (why: ADR 0006) and commit the updated `puzzle-list.json`. Why this format: ADR 0007.

A published file is never changed (why: ADR 0010):

- New version of a puzzle in the same format (series regenerated…): all its files go into a new folder, with the next minor version (`v1_0` → `v1_1`).
- New format: the new puzzles are published with the next major version (`v2_0`), in the same commit as its parser; the older ones stay in their version, so the app keeps a parser for each format.
- The old folders stay, so that the tabs still open on the old app keep working.

## Exercise file

`exercises-YYYY-MM-DD-S.json` (S = series number, from 1), loaded on demand (never all at once):

```json
{"date": "2026-12-12", "series": 1, "grid": "001200009…", "exercises": [ … ]}
```

- `grid`: the starting grid (digits of the magazine), 81 digits row by row, `0` = empty cell.
- `exercises`: the moves, in solving order.

Internal coordinates 0..8: a cell is `[row, col]`, a candidate `[row, col, digit]`; displayed as `RxCy` (1..9). Boxes are numbered 0..8, left to right then top to bottom.

## A move (`exercises[i]`)

| Field          | Content                                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `values`       | the grid at this move, same format as `grid` (the digits not in `grid` were placed since)                                                     |
| `candidates`   | the only candidates to draw: the useful ones, plus every candidate of the start cell (ADR 0008)                                               |
| `underlined`   | underlined candidates (only 2 places in a row, column or box)                                                                                 |
| `eliminated`   | candidates eliminated earlier in the solve, drawn small and grey, struck in red                                                               |
| `target`       | red zone: `{"type": "row" \| "column" \| "box", "index": 0-8, "digit": d}` or `{"type": "cell", "cell": [r, c]}`                              |
| `hypothesis`   | `{"cell": [r, c], "digit": d, "strikes": [[r, c, d], …]}`: the start cell (green) and the eliminated digit                                    |
| `steps`        | the forced placements, see [solution-frames.md](solution-frames.md)                                                                           |
| `otherAnswers` | other candidates of the start cell that also lead to a contradiction: `[{"hypothesis": {…}, "steps": […]}]`; often empty; not read by the app |
| `hint`         | what should have caught the eye, or `null`; not shown by the app                                                                              |

- A unit `target`: `digit` has no place left in that row, column or box. A cell `target`: that cell has no candidate left.
- Every other answer empties the same red zone (`target`); its `hypothesis.cell` is the start cell.
