/** Hidden marks and arrows are routed and avoided like the others: nothing moves when shown. */
import { GridDrawing, Cell, CellDigit, DrawnCandidate, DrawnDigit } from '../grid-model';
import { TONE_COLORS } from '../../shared/tone/tone-colors';
import { getObstacles, placeArrow } from './grid-arrows-routing-utils';
import { ArrowShape, ArrowsScene, BadgeShape } from './grid-arrows-scene-model';

/** `y` of a badge label is the baseline of its text: this far below the centre of the badge. */
const BADGE_BASELINE_OFFSET = 6;

/** No arrow from a candidate to itself; a badge only when the arrow has a label. */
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
    const color = TONE_COLORS[tone];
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
  return candidates.filter(({ circle }) => circle !== undefined).map(({ candidate }) => candidate);
}

/** Circled ones included: their strike is not drawn, but still in the way. Greyed ones are not. */
function getStruckCandidates(candidates: DrawnCandidate[]): CellDigit[] {
  return candidates.filter(isStruckObstacle).map(({ candidate }) => candidate);
}

function isStruckObstacle({ strike, greyed = false }: DrawnCandidate): boolean {
  return strike !== undefined && !greyed;
}
