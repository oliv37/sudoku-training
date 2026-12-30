/** Proves that the arrows, from a question to the grid scene, do not change. */
import exerciseFile from '../../../../public/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
import { toArrowsScene } from '../../grid/grid-arrows/grid-arrows-scene-utils';
import { GridDrawing } from '../../grid/grid-model';
import { getLastStepNumber } from '../exercise-solution/exercise-solution-utils';
import { Question } from '../exercise-model';
import { parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { getGridDrawing } from './exercise-grid-drawing-utils';

const questions = parseExerciseFile(exerciseFile).questions;

function getWholeSolutionDrawing(question: Question): Required<GridDrawing> {
  return getGridDrawing(question, {
    frames: question.solution,
    currentStepNumber: getLastStepNumber(question.solution),
  });
}

function getArrowsScene(question: Question) {
  return toArrowsScene(getWholeSolutionDrawing(question));
}

/** The shape the snapshot was taken with, before the grid was made generic. */
function toSnapshotShape(question: Question) {
  const drawing = getWholeSolutionDrawing(question);
  const scene = toArrowsScene(drawing);
  const getArrowStep = (index: number) => Number(drawing.arrows[index].label);
  const arrows = scene.arrows.map(({ curvePath, headPath, color }, index) => ({
    key: `a${getArrowStep(index)}`,
    frame: getArrowStep(index),
    path: curvePath,
    head: headPath,
    color,
  }));
  const badges = scene.badges.map(({ x, y, textY, label, color }) => ({
    key: `b${label}`,
    frame: Number(label),
    x,
    y,
    textY,
    step: Number(label),
    color,
  }));
  expect(arrows.length).toBe(drawing.arrows.length);
  return { arrows, badges };
}

// The describe and test names are the snapshot keys: rename them in the snapshot too.
describe('grid solution arrows', () => {
  describe('same arrows as before', () => {
    // Taken with the routing checked against `renderCard`: if it differs, the routing changed.
    // Regenerate it only when the test data changes, in a commit that does not change the drawing.
    it.each(questions.map((question, index) => [index + 1, question] as const))(
      'places the arrows of question %i as before',
      (_questionNumber, question) => {
        expect(toSnapshotShape(question)).toMatchSnapshot();
      },
    );

    // If this test fails, the routing changed.
    it('places the two arrows of question 2 exactly', () => {
      const scene = getArrowsScene(questions[1]);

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
