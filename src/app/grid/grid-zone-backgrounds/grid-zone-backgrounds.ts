import { Component, computed, input } from '@angular/core';
import { ZoneShape } from '../grid-scene/grid-scene-model';
import { ZoneView } from './grid-zone-backgrounds-model';

/** Under the grid lines, so the lines stay visible; outlines: `GridZoneOutlines`. */
@Component({
  selector: 'g[appGridZoneBackgrounds]',
  // `svg:` prefix: no <svg> ancestor here, so Angular would create HTML elements, not drawn.
  template: `
    @for (zone of zoneViews(); track zone.key) {
      <svg:rect
        [attr.x]="zone.backgroundRect.x"
        [attr.y]="zone.backgroundRect.y"
        [attr.width]="zone.backgroundRect.width"
        [attr.height]="zone.backgroundRect.height"
        [attr.fill]="zone.backgroundPaint"
      />
    }
  `,
})
export class GridZoneBackgrounds {
  readonly zones = input.required<ZoneShape[]>();
  /** `url(#…)` of the hatch pattern defined by the grid. */
  readonly hatchUrl = input.required<string>();

  protected readonly zoneViews = computed(() => this.zones().map((zone) => this.toZoneView(zone)));

  private toZoneView(zone: ZoneShape): ZoneView {
    return { ...zone, backgroundPaint: this.getBackgroundPaint(zone) };
  }

  private getBackgroundPaint({ background }: ZoneShape): string {
    if (background.kind === 'hatch') {
      return this.hatchUrl();
    }
    return background.color;
  }
}
