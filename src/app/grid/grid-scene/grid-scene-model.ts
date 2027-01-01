/** Positions in SVG user units, ready for the templates. */
import { Rect } from '../grid-coordinates/grid-coordinates-model';

/** One line of the grid: thin between cells, thick between boxes and around the grid. */
export interface LineShape {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thick: boolean;
}

export interface DigitShape {
  key: string;
  x: number;
  y: number;
  digit: number;
  fill: string;
}

/** Each mark is null when the candidate does not have it. */
export interface CandidateShape {
  key: string;
  /** Centre of the candidate. */
  x: number;
  y: number;
  /** Baseline of the text, below the centre so the digit looks centred. */
  textY: number;
  digit: number;
  /** Drawn in grey with its underline; its strike keeps its tone but is thinner. */
  greyed: boolean;
  underlined: boolean;
  /** Where the underline goes, under the digit (drawn only when `underlined`). */
  underline: { x1: number; y1: number; x2: number; y2: number };
  frame: CandidateFrameShape | null;
  strike: CandidateStrikeShape | null;
  circle: CandidateCircleShape | null;
}

export interface CandidateFrameShape {
  /** Not drawn (`display="none"`), but kept in place. */
  hidden: boolean;
  x: number;
  y: number;
  size: number;
  color: string;
  backgroundColor: string;
}

export interface CandidateStrikeShape {
  /** Not drawn (`display="none"`), but kept in place. */
  hidden: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

export interface CandidateCircleShape {
  /** Not drawn (`display="none"`), but kept in place. */
  hidden: boolean;
  color: string;
  bold: boolean;
}

/** A colored cell or unit: its background (under the grid lines) and its outline (over them). */
export interface ZoneShape {
  key: string;
  backgroundRect: Rect;
  background: ZoneBackground;
  /** Drawn inside the zone, so the grid lines do not cover it. */
  outlineRect: Rect;
  outlineColor: string;
  outlineWidth: number;
  /** `stroke-dasharray` of a dashed outline; null for a solid one. */
  outlineDashes: string | null;
}

/** Background of a zone: a light color, or the hatch pattern defined by the grid. */
export type ZoneBackground = { kind: 'color'; color: string } | { kind: 'hatch' };

/** The arrows are in `ArrowsScene`. */
export interface GridScene {
  lines: LineShape[];
  digits: DigitShape[];
  candidates: CandidateShape[];
  zones: ZoneShape[];
}

// Used while building the scene, not drawn directly.

/** How a zone outline is drawn: this far inside the zone, this thick, dashed or not. */
export interface ZoneOutlineStyle {
  inset: number;
  width: number;
  /** `stroke-dasharray`; null for a solid outline. */
  dashes: string | null;
}
