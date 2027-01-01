import { BackgroundTone, Tone } from './tone-model';

/** The green and red of `renderCard`, its branch colors (THEMES.sky.branches), then fuchsia and lime. */
export const TONE_COLORS: Record<Tone, string> = {
  green: '#15924f',
  red: '#e0342a',
  blue: '#1f6fd6',
  violet: '#9b3fd4',
  orange: '#e07800',
  teal: '#0f9aa0',
  grey: '#6b7d93',
  fuchsia: '#c026d3',
  lime: '#65a30d',
};

/** Under a framed candidate, for instance. */
export const TONE_BACKGROUND_COLORS: Record<BackgroundTone, string> = {
  green: '#d2f2df',
  red: '#fbd8d3',
  grey: '#e6ebf1',
};
