import { Cell } from '../../grid/grid-model';
import { ExerciseContent, Question, OtherAnswer, RedZone } from '../exercise-model';
import { ForcedReason, Frame, Unit } from '../exercise-solution/exercise-solution-model';
import {
  ArrivalFile,
  ExerciseFile,
  FrameFile,
  OtherAnswerFile,
  QuestionFile,
} from './exercise-file-model';

/** A hidden single in the file: "caché ligne 3", "caché colonne 2", "caché bloc 5" (1..9). */
const HIDDEN_SINGLE_REASON = /^caché (ligne|colonne|bloc) (\d)$/;

const UNIT_KINDS: Record<string, Unit['kind']> = {
  ligne: 'row',
  colonne: 'column',
  bloc: 'box',
};

export function getExerciseFileUrl(date: string): string {
  return `/data/exercices-${date}.json`;
}

/** Not validated: the file comes from our own export. */
export function parseExerciseFile(file: unknown): ExerciseContent {
  return toExercise(file as ExerciseFile);
}

function toExercise(file: ExerciseFile): ExerciseContent {
  return {
    date: file.nom,
    questions: file.exos.map(toQuestion),
  };
}

function toQuestion(question: QuestionFile): Question {
  return {
    digits: question.vals,
    candidates: toCandidatesByCell(question.cands),
    underlined: question.under,
    startCell: question.depart,
    redZone: toRedZone(question.arrivee),
    expectedAnswer: question.reponse,
    otherAnswers: question.autresReponses.map(toOtherAnswer),
    solution: toSolution(question.frames),
    stepCount: question.etapes,
    contradiction: question.texte,
    missedClue: question.piste,
  };
}

/** Row by row; none for a cell missing from the file (a filled cell). */
function toCandidatesByCell(candidatesByKey: Record<string, number[]>): number[][] {
  const candidates: number[][] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      candidates.push(candidatesByKey[getFileCellKey([r, c])] ?? []);
    }
  }
  return candidates;
}

/** "r,c" (0..8), as in `cands`. */
function getFileCellKey([r, c]: Cell): string {
  return `${r},${c}`;
}

function toRedZone(arrival: ArrivalFile): RedZone {
  return {
    kind: arrival.type,
    name: arrival.nom,
    digit: arrival.chiffre,
    cells: arrival.cases,
  };
}

function toOtherAnswer(otherAnswer: OtherAnswerFile): OtherAnswer {
  return {
    answer: otherAnswer.v,
    solution: toSolution(otherAnswer.frames),
    stepCount: otherAnswer.etapes,
  };
}

function toSolution(frames: FrameFile[]): Frame[] {
  return frames.map(toFrame);
}

function toFrame(frame: FrameFile): Frame {
  switch (frame.kind) {
    case 'hyp':
      return { kind: 'hypothesis', placement: frame.circle, eliminations: frame.strikes };
    case 'dom':
      return {
        kind: 'forced',
        placement: frame.circle,
        eliminations: frame.strikes,
        causeStep: frame.cause,
        reason: parseForcedReason(frame.why),
      };
    case 'bad':
      return { kind: 'contradiction', cells: frame.cells };
  }
}

/** Any reason other than a hidden single is read as a naked single. */
function parseForcedReason(why: string): ForcedReason {
  const match = HIDDEN_SINGLE_REASON.exec(why);
  if (match === null) {
    return { kind: 'naked-single' };
  }
  const unit: Unit = { kind: UNIT_KINDS[match[1]], index: Number(match[2]) - 1 };
  return { kind: 'hidden-single', unit };
}
