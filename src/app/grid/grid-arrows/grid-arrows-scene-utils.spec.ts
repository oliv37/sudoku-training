import { GridDrawing, DrawnArrow } from '../grid-model';
import { TONE_COLORS } from '../../shared/tone/tone-colors';
import { toArrowsScene } from './grid-arrows-scene-utils';

/** A drawing with only these arrows (no digit, no candidate in the way). */
function createDrawingWithArrows(arrows: DrawnArrow[]): GridDrawing {
  return { digits: [], candidates: [], zones: [], arrows };
}

describe('grid arrows scene', () => {
  it('draws each arrow in the color of its tone, hidden or not', () => {
    const { arrows } = toArrowsScene(
      createDrawingWithArrows([
        { from: [4, 1, 5], to: [4, 6, 5], tone: 'blue', hidden: true },
        { from: [0, 0, 1], to: [8, 8, 9], tone: 'orange' },
      ]),
    );
    expect(arrows.map(({ key, hidden, color }) => ({ key, hidden, color }))).toEqual([
      { key: 'arrow-0', hidden: true, color: TONE_COLORS.blue },
      { key: 'arrow-1', hidden: false, color: TONE_COLORS.orange },
    ]);
  });

  it('draws a badge with the label of the arrow, its baseline 6 below the centre', () => {
    const { badges } = toArrowsScene(
      createDrawingWithArrows([{ from: [4, 1, 5], to: [4, 6, 5], tone: 'blue', label: '3' }]),
    );
    expect(badges.length).toBe(1);
    expect(badges[0]).toMatchObject({
      key: 'badge-0',
      hidden: false,
      label: '3',
      color: TONE_COLORS.blue,
    });
    expect(badges[0].textY - badges[0].y).toBe(6);
  });

  it('draws no badge on an arrow without a label', () => {
    const { badges } = toArrowsScene(
      createDrawingWithArrows([{ from: [4, 1, 5], to: [4, 6, 5], tone: 'blue' }]),
    );
    expect(badges).toEqual([]);
  });

  it('draws no arrow from a candidate to itself', () => {
    const scene = toArrowsScene(
      createDrawingWithArrows([{ from: [4, 1, 5], to: [4, 1, 5], tone: 'blue', label: '1' }]),
    );
    expect(scene).toEqual({ arrows: [], badges: [] });
  });

  it('bends an arrow away from a circled candidate in its way', () => {
    const arrow: DrawnArrow = { from: [4, 1, 5], to: [4, 6, 5], tone: 'blue' };
    const alone = toArrowsScene(createDrawingWithArrows([arrow]));
    // The 9 of R5C4 sits next to the gentlest bend, the one taken when nothing is in the way.
    const withObstacle = toArrowsScene({
      ...createDrawingWithArrows([arrow]),
      candidates: [{ candidate: [4, 3, 9], circle: { tone: 'green' } }],
    });
    expect(withObstacle.arrows[0].curvePath).not.toBe(alone.arrows[0].curvePath);
  });

  it('bends an arrow away from a hidden circled candidate too, so nothing moves when it is shown', () => {
    const arrow: DrawnArrow = { from: [4, 1, 5], to: [4, 6, 5], tone: 'blue' };
    const visibleCircle = toArrowsScene({
      ...createDrawingWithArrows([arrow]),
      candidates: [{ candidate: [4, 3, 9], circle: { tone: 'green' } }],
    });
    const hiddenCircle = toArrowsScene({
      ...createDrawingWithArrows([arrow]),
      candidates: [{ candidate: [4, 3, 9], circle: { tone: 'green', hidden: true } }],
    });
    expect(hiddenCircle.arrows[0].curvePath).toBe(visibleCircle.arrows[0].curvePath);
  });

  it('bends an arrow away from a struck candidate, but not from a greyed struck one', () => {
    const arrow: DrawnArrow = { from: [4, 1, 5], to: [4, 6, 5], tone: 'blue' };
    const alone = toArrowsScene(createDrawingWithArrows([arrow]));
    const struck = toArrowsScene({
      ...createDrawingWithArrows([arrow]),
      candidates: [{ candidate: [4, 4, 5], strike: { tone: 'red' } }],
    });
    const greyedStruck = toArrowsScene({
      ...createDrawingWithArrows([arrow]),
      candidates: [{ candidate: [4, 4, 5], greyed: true, strike: { tone: 'red' } }],
    });
    expect(struck.arrows[0].curvePath).not.toBe(alone.arrows[0].curvePath);
    expect(greyedStruck.arrows[0].curvePath).toBe(alone.arrows[0].curvePath);
  });

  it('routes the next arrows around a hidden arrow as around a visible one', () => {
    const first: DrawnArrow = { from: [4, 1, 5], to: [4, 6, 5], tone: 'blue', label: '1' };
    const second: DrawnArrow = { from: [4, 2, 5], to: [4, 7, 5], tone: 'blue', label: '2' };
    const afterVisible = toArrowsScene(createDrawingWithArrows([first, second]));
    const afterHidden = toArrowsScene(
      createDrawingWithArrows([{ ...first, hidden: true }, second]),
    );
    expect(afterHidden.arrows[1].curvePath).toBe(afterVisible.arrows[1].curvePath);
    expect(afterHidden.badges[1]).toEqual(afterVisible.badges[1]);
  });
});
