# Solution diagram (`hypothesis`, `steps`)

Drawn by `Grid` (see `src/app/grid/CLAUDE.md`). The steps are numbered from 1, in the order of `steps`.

- `hypothesis`: `{"cell": [r, c], "digit": v, "strikes": [[r, c, d], …]}`: suppose `v` in `(r, c)` (green circle); `strikes` = candidates struck by this placement.
- `steps[i - 1]`: `{"cell": [r, c], "digit": v, "strikes": […], "cause": k}`, step i: `v` is forced in `(r, c)` (circle numbered i); **arrow** from the circle of step `k` (0 = the hypothesis) to this circle.
- Branches: a step whose `cause` is 0 starts a new branch; the others take the branch of their cause. One color per branch.
- The contradiction is not in the file: the red zone of `target` empties (red outline), shown with the last step.

The drawing follows the reference renderer `renderCard` (see [ADR 0004](../decisions/0004-declarative-port-of-render-card.md)).
