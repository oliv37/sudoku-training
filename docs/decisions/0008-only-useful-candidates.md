# 0008 — A question shows only the useful candidates

Status: accepted.

## Context

Every candidate of the empty cells would hide the move among digits unrelated to it.

## Decision

- The file lists only the candidates to draw (`candidates`): the ones the replay shows for this move, plus every candidate of the start cell (the answer buttons). No decoys. The candidates eliminated by the previous moves (`eliminated`) are drawn as small struck grey digits.
- The solution greys no cell: with only the useful candidates, the greying would not change any drawn candidate. So the steps carry no reason (naked / hidden single).

## Consequences

- Less noise: the user focuses on the move, but no longer sees the whole state of the grid.
