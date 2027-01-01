import {
  GridDrawing,
  DrawnCandidate,
  DrawnDigit,
  DrawnZone,
  ZoneFill,
  ZoneOutline,
} from '../grid-model';
import { getCandidateKey, getCellKey } from '../grid-cells/grid-cells-utils';
import { TONE_BACKGROUND_COLORS, TONE_COLORS } from '../../shared/tone/tone-colors';
import { THEME } from '../grid-theme';
import {
  GridScene,
  CandidateCircleShape,
  CandidateShape,
  CandidateFrameShape,
  CandidateStrikeShape,
  LineShape,
  DigitShape,
  ZoneBackground,
  ZoneOutlineStyle,
  ZoneShape,
} from './grid-scene-model';
import {
  GRID_SIZE,
  CELL_SIZE,
  getCandidateCenter,
  getCellCenter,
  getBoundingRect,
} from '../grid-coordinates/grid-coordinates-utils';
import { Point } from '../grid-coordinates/grid-coordinates-model';

/** `y` of a placed digit is the baseline of its text: this far below the centre of the cell. */
const DIGIT_BASELINE_OFFSET = 20;
/** Same for a candidate (smaller text). */
const CANDIDATE_BASELINE_OFFSET = 8;
/** The underline of a candidate: this far below its centre, this wide on each side. */
const UNDERLINE_OFFSET_Y = 12;
const UNDERLINE_HALF_WIDTH = 8;
/** The strike line is a diagonal across the candidate, this far from its centre on each side. */
const STRIKE_HALF_LENGTH = 9;
const FRAME_SQUARE_SIZE = 24;
/** The square starts this far above the centre of its candidate and goes down past its underline. */
const FRAME_TOP_OFFSET = 10.5;

/** Solid outline of a zone (a single cell, as a rule). */
const SOLID_OUTLINE: ZoneOutlineStyle = { inset: 4, width: 5, dashes: null };
/** Dashed outline, lighter, for a whole unit. */
const DASHED_OUTLINE: ZoneOutlineStyle = { inset: 3, width: 4, dashes: '12 7' };

/** The arrows are built in grid-arrows/. */
export function toGridScene(drawing: GridDrawing): GridScene {
  return {
    lines: getLineShapes(),
    zones: toZoneShapes(drawing.zones ?? []),
    digits: toDigitShapes(drawing.digits ?? []),
    candidates: toCandidateShapes(drawing.candidates ?? []),
  };
}

export function getLineShapes(): LineShape[] {
  const thinLines: LineShape[] = [];
  const thickLines: LineShape[] = [];
  for (let index = 0; index <= 9; index++) {
    const position = index * CELL_SIZE;
    const thick = index % 3 === 0;
    const horizontal = { x1: 0, y1: position, x2: GRID_SIZE, y2: position, thick };
    const vertical = { x1: position, y1: 0, x2: position, y2: GRID_SIZE, thick };
    if (thick) {
      thickLines.push(horizontal, vertical);
    } else {
      thinLines.push(horizontal, vertical);
    }
  }
  // Thin lines first so the thick box lines are drawn on top.
  return [...thinLines, ...thickLines];
}

/** Zones in list order (later ones are painted on top); each outline is drawn inside its zone. */
export function toZoneShapes(zones: DrawnZone[]): ZoneShape[] {
  const shapes: ZoneShape[] = [];
  zones.forEach((zone, index) => {
    const outlineStyle = getZoneOutlineStyle(zone.outline);
    shapes.push({
      key: `zone-${index}`,
      backgroundRect: getBoundingRect(zone.cells),
      background: getZoneBackground(zone.fill),
      outlineRect: getBoundingRect(zone.cells, outlineStyle.inset),
      outlineColor: getZoneOutlineColor(zone.fill),
      outlineWidth: outlineStyle.width,
      outlineDashes: outlineStyle.dashes,
    });
  });
  return shapes;
}

function getZoneBackground(fill: ZoneFill): ZoneBackground {
  switch (fill) {
    case 'green':
      return { kind: 'color', color: TONE_BACKGROUND_COLORS.green };
    case 'red-hatched':
      return { kind: 'hatch' };
  }
}

function getZoneOutlineColor(fill: ZoneFill): string {
  switch (fill) {
    case 'green':
      return TONE_COLORS.green;
    case 'red-hatched':
      return TONE_COLORS.red;
  }
}

function getZoneOutlineStyle(outline: ZoneOutline): ZoneOutlineStyle {
  switch (outline) {
    case 'solid':
      return SOLID_OUTLINE;
    case 'dashed':
      return DASHED_OUTLINE;
  }
}

export function toDigitShapes(digits: DrawnDigit[]): DigitShape[] {
  const shapes: DigitShape[] = [];
  for (const { cell, digit, placed } of digits) {
    const [x, centerY] = getCellCenter(cell);
    const y = centerY + DIGIT_BASELINE_OFFSET;
    shapes.push({ key: getCellKey(cell), x, y, digit, fill: getDigitFill(placed ?? false) });
  }
  return shapes;
}

function getDigitFill(placed: boolean): string {
  return placed ? THEME.placedDigit : THEME.digit;
}

export function toCandidateShapes(candidates: DrawnCandidate[]): CandidateShape[] {
  const shapes: CandidateShape[] = [];
  for (const candidate of candidates) {
    shapes.push(toCandidateShape(candidate));
  }
  return shapes;
}

function toCandidateShape(drawnCandidate: DrawnCandidate): CandidateShape {
  const { candidate, underlined = false, greyed = false } = drawnCandidate;
  const [x, y] = getCandidateCenter(candidate);
  return {
    key: getCandidateKey(candidate),
    x,
    y,
    textY: y + CANDIDATE_BASELINE_OFFSET,
    digit: candidate[2],
    greyed,
    underlined,
    underline: {
      x1: x - UNDERLINE_HALF_WIDTH,
      y1: y + UNDERLINE_OFFSET_Y,
      x2: x + UNDERLINE_HALF_WIDTH,
      y2: y + UNDERLINE_OFFSET_Y,
    },
    frame: toCandidateFrameShape(drawnCandidate, [x, y]),
    strike: toCandidateStrikeShape(drawnCandidate, [x, y]),
    circle: toCandidateCircleShape(drawnCandidate),
  };
}

/** `[x, y]`: the centre of the candidate. */
function toCandidateFrameShape(
  { frame }: DrawnCandidate,
  [x, y]: Point,
): CandidateFrameShape | null {
  if (frame === undefined) {
    return null;
  }
  return {
    hidden: frame.hidden ?? false,
    x: x - FRAME_SQUARE_SIZE / 2,
    y: y - FRAME_TOP_OFFSET,
    size: FRAME_SQUARE_SIZE,
    color: TONE_COLORS[frame.tone],
    backgroundColor: TONE_BACKGROUND_COLORS[frame.tone],
  };
}

/** `[x, y]`: the centre of the candidate. */
function toCandidateStrikeShape(
  { strike, circle }: DrawnCandidate,
  [x, y]: Point,
): CandidateStrikeShape | null {
  // As in the reference renderer, a circled candidate is never drawn struck.
  if (strike === undefined || circle !== undefined) {
    return null;
  }
  return {
    hidden: strike.hidden ?? false,
    x1: x - STRIKE_HALF_LENGTH,
    y1: y + STRIKE_HALF_LENGTH,
    x2: x + STRIKE_HALF_LENGTH,
    y2: y - STRIKE_HALF_LENGTH,
    color: TONE_COLORS[strike.tone],
  };
}

function toCandidateCircleShape({ circle }: DrawnCandidate): CandidateCircleShape | null {
  if (circle === undefined) {
    return null;
  }
  return {
    hidden: circle.hidden ?? false,
    color: TONE_COLORS[circle.tone],
    bold: circle.bold ?? false,
  };
}
