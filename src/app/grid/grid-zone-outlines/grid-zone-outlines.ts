import { Component, input } from '@angular/core';
import { ZoneShape } from '../grid-scene/grid-scene-model';

/**
 * Outlines of the colored cells and units, in list order. Drawn over the grid lines, so the lines
 * do not cover them; the backgrounds are an earlier layer (`GridZoneBackgrounds`).
 */
@Component({
  selector: 'g[appGridZoneOutlines]',
  // Elements prefixed with `svg:`: this template has no <svg> ancestor, so without the prefix
  // Angular would create HTML elements, which the browser does not draw.
  template: `
    @for (zone of zones(); track zone.key) {
      <svg:rect
        [attr.x]="zone.outlineRect.x"
        [attr.y]="zone.outlineRect.y"
        [attr.width]="zone.outlineRect.width"
        [attr.height]="zone.outlineRect.height"
        fill="none"
        [attr.stroke]="zone.outlineColor"
        [attr.stroke-width]="zone.outlineWidth"
        [attr.stroke-dasharray]="zone.outlineDashes"
      />
    }
  `,
})
export class GridZoneOutlines {
  readonly zones = input.required<ZoneShape[]>();
}
