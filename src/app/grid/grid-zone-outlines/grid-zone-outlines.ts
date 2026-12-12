import { Component, input } from '@angular/core';
import { ZoneShape } from '../grid-scene/grid-scene-model';

/** Over the grid lines, so they do not cover the outlines; backgrounds: `GridZoneBackgrounds`. */
@Component({
  selector: 'g[appGridZoneOutlines]',
  // `svg:` prefix: no <svg> ancestor here, so Angular would create HTML elements, not drawn.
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
