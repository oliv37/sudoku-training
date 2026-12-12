/** Positions in SVG user units, ready for the template. */

export interface ArrowShape {
  key: string;
  /** Not drawn (`display="none"`), but kept in place. */
  hidden: boolean;
  curvePath: string;
  headPath: string;
  color: string;
}

export interface BadgeShape {
  key: string;
  /** Not drawn (`display="none"`), but kept in place. */
  hidden: boolean;
  /** Centre of the badge. */
  x: number;
  y: number;
  /** Baseline of the label, below the centre so the label looks centred. */
  textY: number;
  label: string;
  color: string;
}

/** Every arrow, then every badge: the badges are painted on top of all the arrows. */
export interface ArrowsScene {
  arrows: ArrowShape[];
  badges: BadgeShape[];
}
