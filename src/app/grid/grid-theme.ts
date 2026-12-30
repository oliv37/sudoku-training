/** The "Ciel" theme of `renderCard` (THEMES.sky, docs/decisions/0004), not the Tailwind tokens. */
import { BackgroundTone, Tone } from './grid-model';

export const THEME = {
  thinLine: '#2b2d30',
  thickLine: '#123a66',
  candidate: '#1d3557',
  /** Greyed candidates and their underline (about 5:1 on white: AA for text). */
  greyedCandidate: '#5a7290',
  /** Large digits of the filled cells. */
  digit: '#0f2a4a',
  underline: '#111111',
  background: '#ffffff',
  /** Label inside the colored badges of the arrows. */
  badgeText: '#ffffff',
} as const;

/** The green and red of `renderCard`, then its branch colors (THEMES.sky.branches). */
export const TONE_COLORS: Record<Tone, string> = {
  green: '#15924f',
  red: '#e0342a',
  blue: '#1f6fd6',
  violet: '#9b3fd4',
  orange: '#e07800',
  teal: '#0f9aa0',
  grey: '#6b7d93',
};

/** Under a framed candidate, for instance. */
export const TONE_BACKGROUND_COLORS: Record<BackgroundTone, string> = {
  green: '#d2f2df',
  red: '#fbd8d3',
  grey: '#e6ebf1',
};
