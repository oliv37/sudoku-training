# 0008 — A question shows only the useful candidates

Status: accepted.

## Context

A question showed every candidate of the empty cells. The solution greyed the cells outside the chain, using the reason of each step (naked single, or hidden single in a given unit) to keep the cells that justify a hidden single.

## Decision

- The file lists only the candidates to draw (`candidates`): the ones the replay shows for this move, plus every candidate of the start cell (the answer buttons). No decoys. The candidates eliminated by the previous moves (`eliminated`) are drawn as small struck grey digits.
- The solution no longer greys any cell: with only the useful candidates, the greying would not change any drawn candidate. The steps carry no reason anymore.

## Consequences

- Less noise: the user focuses on the move, but no longer sees the whole state of the grid.
- `getInvolvedCells` and the greying of the solution are removed.
