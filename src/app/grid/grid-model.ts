/** Cell coordinates, 0..8: [row, column]. */
export type Cell = [number, number];
/** A digit in a cell: [row, column, digit]. */
export type CellDigit = [number, number, number];

/** Colors in `TONE_COLORS` (grid-theme.ts). */
export type Tone = 'green' | 'red' | 'blue' | 'violet' | 'orange' | 'teal' | 'grey';

/** Tones that also have a light color in `TONE_BACKGROUND_COLORS`. */
export type BackgroundTone = 'green' | 'red' | 'grey';

export interface GridDrawing {
  digits?: DrawnDigit[];
  candidates?: DrawnCandidate[];
  /** Drawn under the digits, in list order. */
  zones?: DrawnZone[];
  /** In list order: each arrow avoids those before it, so the order changes how they bend. */
  arrows?: DrawnArrow[];
}

export interface DrawnDigit {
  cell: Cell;
  digit: number;
}

export interface DrawnCandidate {
  candidate: CellDigit;
  underlined?: boolean;
  /** Drawn in grey, with its marks (e.g. a candidate already eliminated); its strike is no obstacle for the arrows. */
  greyed?: boolean;
  strike?: CandidateStrike;
  /** A circled candidate is never drawn struck, even when it has a strike. */
  circle?: CandidateCircle;
  frame?: CandidateFrame;
}

/** Diagonal line across the candidate, in its tone (thinner on a greyed candidate). */
export interface CandidateStrike {
  tone: Tone;
  /** Not drawn, but still an obstacle for the arrows: nothing moves when it is shown. */
  hidden?: boolean;
}

export interface CandidateCircle {
  tone: Tone;
  /** Thicker line. */
  bold?: boolean;
  /** Not drawn, but still an obstacle for the arrows: nothing moves when it is shown. */
  hidden?: boolean;
}

/** Square around the candidate, with a light background. */
export interface CandidateFrame {
  tone: BackgroundTone;
  /** Not drawn, but still an obstacle for the arrows: nothing moves when it is shown. */
  hidden?: boolean;
}

/** A single cell or a whole unit (the rectangle around its cells). */
export interface DrawnZone {
  cells: Cell[];
  fill: ZoneFill;
  /** In the color of the fill: solid, or dashed (lighter, for a whole unit). */
  outline: ZoneOutline;
}

export type ZoneFill = 'green' | 'red-hatched';

export type ZoneOutline = 'solid' | 'dashed';

/** Curved arrow from a candidate to another. */
export interface DrawnArrow {
  from: CellDigit;
  to: CellDigit;
  tone: Tone;
  /** Text of the round badge on the arrow (e.g. a number); no badge without one. */
  label?: string;
  /** Not drawn, but still an obstacle for the arrows: nothing moves when it is shown. */
  hidden?: boolean;
}
