# Solution diagram (`frames`)

Drawn by `Board` (see `src/app/board/CLAUDE.md`). Ordered list; the steps are numbered continuously.

- `frames[0]`: `{"kind": "hyp", "circle": [r, c, v], "strikes": [[r, c, d], …]}`, the hypothesis: suppose `v` in `(r, c)` (green circle); `strikes` = candidates struck by this placement.
- `frames[1..n]`: `{"kind": "dom", "circle": [r, c, v], "strikes": […], "cause": k, "why": "nu" | "caché ligne 3" | …}`, step i: `v` is forced in `(r, c)` (blue circle numbered i); **arrow** from the circle of `frames[k]` to this circle; `why` = naked or hidden single (unit in French).
- last: `{"kind": "bad", "cells": [[r, c], …], "unit": "bloc 3" | null}`, the zone that empties (red outline).

The drawing follows the reference renderer `renderCard` (see [ADR 0004](../decisions/0004-declarative-port-of-render-card.md)).
