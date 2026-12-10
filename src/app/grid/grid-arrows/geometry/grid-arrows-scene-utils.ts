/**
 * Builds the scene of the arrows of a drawing and of their badges. The arrows are routed in list
 * order (grid-arrows-routing-utils.ts): each one avoids the digits, the marks, and the arrows and badges
 * placed before it. Hidden marks and arrows are routed and avoided like the others, so nothing
 * moves when they are shown.
 */
import { GridDrawing, Cell, CellDigit, DrawnCandidate, DrawnDigit } from '../../grid-model';
import { getToneColor } from '../../grid-theme';
import { getObstacles, placeArrow } from './grid-arrows-routing-utils';
import { ArrowShape, ArrowsScene, BadgeShape } from './grid-arrows-scene-model';

/** `y` of a badge label is the baseline of its text: this far below the centre of the badge. */
const BADGE_BASELINE_OFFSET = 6;

/** Each arrow and its badge (when it has a label); no arrow from a candidate to itself. */
export function toArrowsScene(drawing: GridDrawing): ArrowsScene {
  const candidates = drawing.candidates ?? [];
  const obstacles = getObstacles(
    getDigitCells(drawing.digits ?? []),
    getCircledCandidates(candidates),
    getStruckCandidates(candidates),
  );
  const arrows: ArrowShape[] = [];
  const badges: BadgeShape[] = [];
  const drawnArrows = drawing.arrows ?? [];
  drawnArrows.forEach(({ from, to, tone, label, hidden = false }, index) => {
    const arrow = placeArrow(from, to, obstacles);
    if (arrow === null) {
      return;
    }
    const color = getToneColor(tone);
    arrows.push({
      key: `arrow-${index}`,
      hidden,
      curvePath: arrow.curvePath,
      headPath: arrow.headPath,
      color,
    });
    if (label === undefined) {
      return;
    }
    const [x, y] = arrow.badgePosition;
    badges.push({
      key: `badge-${index}`,
      hidden,
      x,
      y,
      textY: y + BADGE_BASELINE_OFFSET,
      label,
      color,
    });
  });
  return { arrows, badges };
}

function getDigitCells(digits: DrawnDigit[]): Cell[] {
  return digits.map(({ cell }) => cell);
}

function getCircledCandidates(candidates: DrawnCandidate[]): CellDigit[] {
  return candidates
    .filter(({ circled }) => circled !== undefined)
    .map(({ candidate }) => candidate);
}

/** Every struck candidate, circled ones included: their strike is not drawn, but still in the way. */
function getStruckCandidates(candidates: DrawnCandidate[]): CellDigit[] {
  return candidates.filter(({ struck }) => struck !== undefined).map(({ candidate }) => candidate);
}
