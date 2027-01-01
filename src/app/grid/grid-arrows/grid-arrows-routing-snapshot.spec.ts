import arrowsFixtures from '../grid-testing/grid-arrows-fixtures.json';
import { GridDrawing } from '../grid-model';
import { toArrowsScene } from './grid-arrows-scene-utils';

const drawings = arrowsFixtures as GridDrawing[];

// The describe and test names are the snapshot keys: rename them in the snapshot too.
describe('grid arrows routing', () => {
  describe('same arrows as before', () => {
    // Taken with the routing checked against `renderCard`: if it differs, the routing changed.
    // Regenerate it only when the fixtures change, in a commit that does not change the drawing.
    it.each(drawings.map((drawing, index) => [index + 1, drawing] as const))(
      'places the arrows of drawing %i as before',
      (_drawingNumber, drawing) => {
        expect(toArrowsScene(drawing)).toMatchSnapshot();
      },
    );

    // If this test fails, the routing changed.
    it('places the two arrows of drawing 2 exactly', () => {
      const scene = toArrowsScene(drawings[1]);

      expect(
        scene.arrows.map(({ curvePath, headPath }) => ({ path: curvePath, head: headPath })),
      ).toEqual([
        {
          path: 'M511.38921175119896 71.38313481679332 Q467.6455259555297 77.44378387741372 430.38184015986053 53.744432938034144',
          head: 'M421.09999549634347 47.8412677156861 L433.8700741548844 48.259706545955865 L426.8936061648367 59.229159330112424 Z',
        },
        {
          path: 'M525.205217215809 91.76869670514645 Q457.7819949365268 354.2280303808393 436.43877265724467 624.3673640565321',
          head: 'M435.57238239151746 635.3331913352855 L429.9589656288904 623.8554061722388 L442.91857968559896 624.8793219408254 Z',
        },
      ]);
      expect(scene.badges.map(({ x, y }) => [x, y])).toEqual([
        [465.2231472213575, 88.56878250842666],
        [469.3019949365268, 356.14803038083926],
      ]);
    });
  });
});
