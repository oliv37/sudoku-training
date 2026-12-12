/** Proves that the arrows, from a question to the grid scene, are still those of `renderCard`. */
import exerciseFile from '../../../../public/data/exercices-2026-11-14.json';
import { toArrowsScene } from '../../grid/grid-arrows/geometry/grid-arrows-scene-utils';
import { GridDrawing } from '../../grid/grid-model';
import { getLastStep } from '../exercise-solution/exercise-solution-utils';
import { Question } from '../exercise-model';
import { parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { getGridDrawing } from './exercise-grid-drawing-utils';

const questions = parseExerciseFile(exerciseFile).questions;

function getWholeSolutionDrawing(question: Question): Required<GridDrawing> {
  return getGridDrawing(question, {
    frames: question.solution,
    shownStep: getLastStep(question.solution),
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
  describe('same arrows as the reference renderer', () => {
    // Checked against `renderCard`: if it differs, the routing changed; never update it.
    it.each(questions.map((question, index) => [index + 1, question] as const))(
      'places the arrows of question %i as before',
      (_questionNumber, question) => {
        expect(toSnapshotShape(question)).toMatchSnapshot();
      },
    );

    // Identical to `renderCard`: if this test fails, the routing changed.
    it('places the two arrows of question 1 exactly', () => {
      const scene = getArrowsScene(questions[0]);

      expect(
        scene.arrows.map(({ curvePath, headPath }) => ({ path: curvePath, head: headPath })),
      ).toEqual([
        {
          path: 'M554.8445274471608 160.96068640060406 Q608.1872156002389 348.99751508731566 529.8351622898034 528.0624392460994',
          head: 'M525.4256284765836 538.139939509065 L523.8802757707783 525.4568056291968 L535.7900488088285 530.6680728630021 Z',
        },
        {
          path: 'M544.8734014774932 552.929173455035 Q634.1172348595609 550.9090666308721 721.2010682416285 531.2889598067093',
          head: 'M731.9320825320067 528.8712476030548 L722.6297163619697 537.6300137055691 L719.7724201212873 524.9479059078494 Z',
        },
      ]);
      expect(scene.badges.map(({ x, y }) => [x, y])).toEqual([
        [575.2635302343605, 346.7545389553337],
        [633.5772348595608, 546.5090666308721],
      ]);
    });
  });
});
