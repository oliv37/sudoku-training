/** Types of the arrow routing (grid-arrows-routing-utils.ts). */
import { Point } from '../../grid-coordinates/grid-coordinates-model';

/** Which way an arrow goes: [1, 0] = to the right, [0, 1] = down. */
export type Direction = [number, number];

/** Something an arrow or a badge should not cross: a disc, heavier when it matters more. */
export interface Obstacle {
  x: number;
  y: number;
  radius: number;
  weight: number;
}

/** An arrow routed between two candidates: SVG paths of its curve and of its head, and where its badge goes. */
export interface RoutedArrow {
  curvePath: string;
  headPath: string;
  /** Centre of the badge; its place is kept free even when the arrow has no badge. */
  badgePosition: Point;
}

/** Quadratic Bézier curve: from `start` to `end`, pulled towards `control`. */
export interface Curve {
  start: Point;
  control: Point;
  end: Point;
}
