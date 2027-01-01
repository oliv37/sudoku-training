# 0014 — The color of a digit says what it is, not who wrote it

Status: accepted.

## Context

The grid showed every digit in the same color: the user could not tell the digits of the magazine from those placed since. Many sudoku apps give one color to everything the player adds, digits and candidates alike. The grid will become playable (`docs/roadmap.md`): the rule must hold for the exercise and for play, so that the exercise does not change again.

## Decision

- The large digits: dark blue for the starting grid, bright blue for a digit placed since, by the solve or by the player.
- The candidates: dark blue, whoever wrote them; those eliminated earlier stay grey. Their small size already tells them from the large digits.
- The marks (circles, strikes, frames, arrows) keep every tone of the palette.
- The steps of a solution, one color per branch: fuchsia, orange, then lime. Never blue, green or red: they already mean a placed digit, the start and the contradiction.

## Consequences

- Bright blue candidates were tried: a blue circle around a bright blue candidate was hard to see, and the exercise is read through these marks.
- What the player adds has two colors: bright blue for a digit, dark blue for a candidate.
- The first branch was blue, like the placed digits. Tried instead: violet and indigo (too close to blue), teal and emerald (too close to the green start), rose (reads as red).
- The white number in the badges of orange and lime is about 3:1 on its color: enough for a bold digit only.
