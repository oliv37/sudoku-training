/**
 * Routing of the arrows. Each arrow goes from a candidate to another, as a quadratic curve that
 * avoids what is already drawn: placed digits, circles, struck candidates, and the arrows and
 * badges placed before it.
 *
 * Port of the arrow routing of the reference renderer `renderCard` (docs/decisions/0004): same
 * constants and same operations in the same order, so the curves come out exactly the same.
 */
import { Cell, CellDigit } from '../../grid-model';
import {
  GRID_SIZE,
  getCandidateCenter,
  getCellCenter,
} from '../../grid-coordinates/grid-coordinates-utils';
import { Point } from '../../grid-coordinates/grid-coordinates-model';
import { RoutedArrow, Curve, Direction, Obstacle } from './grid-arrows-routing-model';

/** Size and weight of each kind of obstacle. */
const DIGIT_OBSTACLE = { radius: 32, weight: 1 };
const CIRCLED_CANDIDATE_OBSTACLE = { radius: 27, weight: 3 };
const STRUCK_CANDIDATE_OBSTACLE = { radius: 17, weight: 1 };
const BADGE_OBSTACLE = { radius: 28, weight: 4 };
const CURVE_OBSTACLE = { radius: 14, weight: 1.2 };

/** The curve starts this far from the centre of the start candidate, outside its circle… */
const START_GAP = 17;
/** …and stops this far from the centre of the end candidate, leaving room for the head. */
const END_GAP = 27;

/**
 * Bends tried, as a share of the arrow length, on both sides of the straight line. Tried in this
 * order: when two bends are equally good, the first one wins.
 */
const BEND_RATIOS = [0.12, -0.12, 0.24, -0.24, 0.04, -0.04, 0.36, -0.36];
/** Cost of bending, per unit of ratio: straighter arrows are preferred. */
const BEND_COST = 1.5;
/** Cost of a curve whose middle leaves the grid (closer than the margin to its edge). */
const CLOSE_TO_EDGE_COST = 5;
const GRID_EDGE_MARGIN = 6;

/** Places tried for the badge along the curve (0 = start, 1 = end), from the middle outwards. */
const BADGE_POSITIONS_ON_CURVE = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74];
/** Cost of moving the badge away from the middle of the curve. */
const BADGE_OFF_CENTER_COST = 0.6;
/** On an arrow shorter than this, the badge goes beside the curve, so it does not hide it. */
const SHORT_ARROW_LENGTH = 130;
const BADGE_SIDE_SHIFT = 19;

/** Arrow head: a triangle this long, and this wide on each side of the curve. */
const HEAD_LENGTH = 11;
const HEAD_HALF_WIDTH = 6.5;

/** What the arrows must avoid before any arrow is drawn. */
export function getObstacles(
  digitCells: Cell[],
  circledCandidates: CellDigit[],
  struckCandidates: CellDigit[],
): Obstacle[] {
  const obstacles: Obstacle[] = [];
  for (const cell of digitCells) {
    const [x, y] = getCellCenter(cell);
    obstacles.push({ x, y, ...DIGIT_OBSTACLE });
  }
  for (const candidate of circledCandidates) {
    const [x, y] = getCandidateCenter(candidate);
    obstacles.push({ x, y, ...CIRCLED_CANDIDATE_OBSTACLE });
  }
  for (const candidate of struckCandidates) {
    const [x, y] = getCandidateCenter(candidate);
    obstacles.push({ x, y, ...STRUCK_CANDIDATE_OBSTACLE });
  }
  return obstacles;
}

/**
 * Curved arrow from candidate `from` to candidate `to`, avoiding the obstacles; null when both are
 * the same candidate. Adds the arrow and its badge to `obstacles`, so later arrows avoid them.
 */
export function placeArrow(
  from: CellDigit,
  to: CellDigit,
  obstacles: Obstacle[],
): RoutedArrow | null {
  const [fromX, fromY] = getCandidateCenter(from);
  const [toX, toY] = getCandidateCenter(to);
  const deltaX = toX - fromX;
  const deltaY = toY - fromY;
  const length = Math.hypot(deltaX, deltaY);
  if (length < 1) {
    return null;
  }
  // Unit vector from `from` to `to`.
  const direction: Direction = [deltaX / length, deltaY / length];
  const [directionX, directionY] = direction;
  const start: Point = [fromX + directionX * START_GAP, fromY + directionY * START_GAP];
  const end: Point = [toX - directionX * END_GAP, toY - directionY * END_GAP];

  const control = chooseControlPoint(start, end, length, direction, obstacles);
  const curve: Curve = { start, control, end };
  const badgePosition = chooseBadgePosition(curve, length, direction, obstacles);
  addArrowToObstacles(curve, badgePosition, obstacles);
  return { curvePath: toCurvePath(curve), headPath: toHeadPath(curve), badgePosition };
}

/** Tries every bend of `BEND_RATIOS` and keeps the one whose curve is the least obstructed. */
function chooseControlPoint(
  start: Point,
  end: Point,
  length: number,
  direction: Direction,
  obstacles: Obstacle[],
): Point {
  let bestControl: Point = [0, 0];
  let bestCost = Infinity;
  for (const ratio of BEND_RATIOS) {
    const control = getControlPoint(start, end, getBendOffset(ratio, length), direction);
    const cost = getCurveCost(ratio, { start, control, end }, obstacles);
    if (cost < bestCost) {
      bestCost = cost;
      bestControl = control;
    }
  }
  return bestControl;
}

/**
 * Distance of the control point from the straight line, signed (the side of the bend): a share of
 * the arrow length, capped, with a higher cap for stronger bends.
 */
function getBendOffset(ratio: number, length: number): number {
  const strength = Math.abs(ratio);
  return Math.sign(ratio) * Math.min(strength * length, getMaxBendOffset(strength));
}

function getMaxBendOffset(strength: number): number {
  if (strength > 0.3) {
    return 96;
  }
  if (strength > 0.2) {
    return 66;
  }
  return 38;
}

/** Control point: the middle of the straight line, moved sideways by `offset`. */
function getControlPoint(
  start: Point,
  end: Point,
  offset: number,
  [directionX, directionY]: Direction,
): Point {
  return [
    (start[0] + end[0]) / 2 - directionY * offset,
    (start[1] + end[1]) / 2 + directionX * offset,
  ];
}

/** How strong the bend is, plus how obstructed the curve is along its length. */
function getCurveCost(ratio: number, curve: Curve, obstacles: Obstacle[]): number {
  let cost = Math.abs(ratio) * BEND_COST;
  for (let positionOnCurve = 0.12; positionOnCurve < 0.9; positionOnCurve += 0.08) {
    cost += getObstructionAt(getPointOnCurve(curve, positionOnCurve), obstacles);
  }
  if (isMiddleTooCloseToEdge(curve)) {
    cost += CLOSE_TO_EDGE_COST;
  }
  return cost;
}

function isMiddleTooCloseToEdge(curve: Curve): boolean {
  const [x, y] = getPointOnCurve(curve, 0.5);
  const min = GRID_EDGE_MARGIN;
  const max = GRID_SIZE - GRID_EDGE_MARGIN;
  return x < min || x > max || y < min || y > max;
}

/** The badge goes near the middle of the curve, where it is the least obstructed. */
function chooseBadgePosition(
  curve: Curve,
  length: number,
  [directionX, directionY]: Direction,
  obstacles: Obstacle[],
): Point {
  const sideShifts = length < SHORT_ARROW_LENGTH ? [BADGE_SIDE_SHIFT, -BADGE_SIDE_SHIFT] : [0];
  let bestPosition: Point = [0, 0];
  let bestCost = Infinity;
  for (const positionOnCurve of BADGE_POSITIONS_ON_CURVE) {
    for (const shift of sideShifts) {
      const [x, y] = getPointOnCurve(curve, positionOnCurve);
      const position: Point = [x - directionY * shift, y + directionX * shift];
      const offCenterCost = Math.abs(positionOnCurve - 0.5) * BADGE_OFF_CENTER_COST;
      const cost = getObstructionAt(position, obstacles) + offCenterCost;
      if (cost < bestCost) {
        bestCost = cost;
        bestPosition = position;
      }
    }
  }
  return bestPosition;
}

/** The badge and points along the curve become obstacles for the next arrows. */
function addArrowToObstacles(curve: Curve, badgePosition: Point, obstacles: Obstacle[]): void {
  obstacles.push({ x: badgePosition[0], y: badgePosition[1], ...BADGE_OBSTACLE });
  for (let positionOnCurve = 0.15; positionOnCurve < 0.9; positionOnCurve += 0.1) {
    const [x, y] = getPointOnCurve(curve, positionOnCurve);
    obstacles.push({ x, y, ...CURVE_OBSTACLE });
  }
}

/**
 * How much a point is in the way: for each obstacle it sits in, the obstacle's weight, scaled by
 * how deep the point is (full weight at the centre, nothing at the edge).
 */
function getObstructionAt([x, y]: Point, obstacles: Obstacle[]): number {
  let total = 0;
  for (const obstacle of obstacles) {
    const distance = Math.hypot(x - obstacle.x, y - obstacle.y);
    if (distance < obstacle.radius) {
      total += obstacle.weight * (1 - distance / obstacle.radius);
    }
  }
  return total;
}

/** `positionOnCurve`: 0 = start, 1 = end. */
function getPointOnCurve({ start, control, end }: Curve, positionOnCurve: number): Point {
  const remaining = 1 - positionOnCurve;
  const startWeight = remaining * remaining;
  const controlWeight = 2 * remaining * positionOnCurve;
  const endWeight = positionOnCurve * positionOnCurve;
  return [
    startWeight * start[0] + controlWeight * control[0] + endWeight * end[0],
    startWeight * start[1] + controlWeight * control[1] + endWeight * end[1],
  ];
}

/** SVG path of the curve. */
function toCurvePath({ start, control, end }: Curve): string {
  return `M${start[0]} ${start[1]} Q${control[0]} ${control[1]} ${end[0]} ${end[1]}`;
}

/** SVG path of the head: a triangle at the end of the curve, pointing along it. */
function toHeadPath({ control, end }: Curve): string {
  const tangentX = end[0] - control[0];
  const tangentY = end[1] - control[1];
  // `|| 1` avoids a division by zero when the control point is on the end.
  const tangentLength = Math.hypot(tangentX, tangentY) || 1;
  const alongX = tangentX / tangentLength;
  const alongY = tangentY / tangentLength;
  const tip: Point = [end[0] + alongX * HEAD_LENGTH, end[1] + alongY * HEAD_LENGTH];
  const left: Point = [end[0] - alongY * HEAD_HALF_WIDTH, end[1] + alongX * HEAD_HALF_WIDTH];
  const right: Point = [end[0] + alongY * HEAD_HALF_WIDTH, end[1] - alongX * HEAD_HALF_WIDTH];
  return `M${tip[0]} ${tip[1]} L${left[0]} ${left[1]} L${right[0]} ${right[1]} Z`;
}
