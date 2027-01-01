/** The "Ciel" theme of `renderCard` (THEMES.sky, docs/decisions/0004), not the Tailwind tokens. */
export const THEME = {
  thinLine: '#2b2d30',
  thickLine: '#123a66',
  candidate: '#1d3557',
  /** Greyed candidates and their underline (about 5:1 on white: AA for text). */
  greyedCandidate: '#5a7290',
  /** Large digits of the filled cells. */
  digit: '#0f2a4a',
  /** Digits placed since the starting grid (about 5.7:1 on white: AA for text). */
  placedDigit: '#2563c4',
  underline: '#111111',
  background: '#ffffff',
  /** Label inside the colored badges of the arrows. */
  badgeText: '#ffffff',
} as const;
