import { Component, input } from '@angular/core';
import { DigitShape } from '../grid-scene/grid-scene-model';
import { THEME } from '../grid-theme';

@Component({
  selector: 'g[appGridDigits]',
  // `svg:` prefix: no <svg> ancestor here, so Angular would create HTML elements, not drawn.
  template: `
    @for (digit of digits(); track digit.key) {
      <svg:text
        [attr.x]="digit.x"
        [attr.y]="digit.y"
        text-anchor="middle"
        [attr.fill]="theme.digit"
        font-family="Barlow"
        font-weight="700"
        font-size="58"
      >
        {{ digit.digit }}
      </svg:text>
    }
  `,
})
export class GridDigits {
  readonly digits = input.required<DigitShape[]>();

  protected readonly theme = THEME;
}
