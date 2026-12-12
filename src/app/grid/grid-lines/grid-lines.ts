import { Component, input } from '@angular/core';
import { LineShape } from '../grid-scene/grid-scene-model';
import { THEME } from '../grid-theme';

@Component({
  selector: 'g[appGridLines]',
  // `svg:` prefix: no <svg> ancestor here, so Angular would create HTML elements, not drawn.
  template: `
    @for (line of lines(); track $index) {
      <svg:line
        [attr.x1]="line.x1"
        [attr.y1]="line.y1"
        [attr.x2]="line.x2"
        [attr.y2]="line.y2"
        [attr.stroke]="line.thick ? theme.thickLine : theme.thinLine"
        [attr.stroke-width]="line.thick ? 7 : 1.8"
        stroke-linecap="square"
      />
    }
  `,
})
export class GridLines {
  readonly lines = input.required<LineShape[]>();

  protected readonly theme = THEME;
}
