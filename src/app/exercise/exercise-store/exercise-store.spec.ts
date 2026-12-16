import { ApplicationRef, Injector, WritableSignal, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import exerciseFile from '../../../../public/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
import { ExerciseStore } from './exercise-store';

const DATE = '2026-12-12';
const EXERCISE_FILE_URL = '/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
const QUESTION_COUNT = exerciseFile.exercises.length;

describe('ExerciseStore', () => {
  let store: InstanceType<typeof ExerciseStore>;
  let httpTesting: HttpTestingController;
  let date: WritableSignal<string>;
  let questionNumber: WritableSignal<number>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ExerciseStore, provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(ExerciseStore);
    httpTesting = TestBed.inject(HttpTestingController);
    date = signal(DATE);
    questionNumber = signal(1);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  function initExercise(): void {
    store.initExercise({ date, seriesNumber: signal(1), questionNumber }, TestBed.inject(Injector));
    TestBed.tick();
  }

  async function serveExerciseFileRequest(): Promise<void> {
    httpTesting.expectOne(EXERCISE_FILE_URL).flush(exerciseFile);
    await TestBed.inject(ApplicationRef).whenStable();
  }

  async function failExerciseFileRequest(status: number): Promise<void> {
    httpTesting.expectOne(EXERCISE_FILE_URL).flush(null, { status, statusText: 'Error' });
    await TestBed.inject(ApplicationRef).whenStable();
  }

  async function loadExercise(): Promise<void> {
    initExercise();
    await serveExerciseFileRequest();
  }

  describe('exercise file', () => {
    it('has no exercise while the file loads', () => {
      initExercise();

      expect(store.exercise()).toBeNull();
      expect(store.isLoading()).toBe(true);
      expect(store.hasLoadError()).toBe(false);
      httpTesting.expectOne(EXERCISE_FILE_URL);
    });

    it('has the exercise once the file is loaded', async () => {
      await loadExercise();

      expect(store.exercise()?.date).toBe(DATE);
      expect(store.questionCount()).toBe(QUESTION_COUNT);
      expect(store.isLoading()).toBe(false);
      expect(store.hasLoadError()).toBe(false);
    });

    it('has a load error when the file is missing', async () => {
      initExercise();
      await failExerciseFileRequest(404);

      expect(store.hasLoadError()).toBe(true);
      expect(store.exercise()).toBeNull();
    });

    it('has a load error, without any request, for a date without puzzle', async () => {
      date.set('1999-01-01');
      initExercise();
      await TestBed.inject(ApplicationRef).whenStable();

      expect(store.hasLoadError()).toBe(true);
      httpTesting.expectNone(() => true);
    });

    it('loads the file again on retry', async () => {
      initExercise();
      await failExerciseFileRequest(500);

      store.retryLoad();
      TestBed.tick();
      await serveExerciseFileRequest();

      expect(store.hasLoadError()).toBe(false);
      expect(store.questionCount()).toBe(QUESTION_COUNT);
    });
  });

  describe('questions', () => {
    it('starts at the question given', async () => {
      questionNumber.set(3);
      await loadExercise();

      expect(store.questionNumber()).toBe(3);
      expect(store.question()).toBe(store.exercise()?.questions[2]);
    });

    it('follows the question given', async () => {
      await loadExercise();

      questionNumber.set(2);
      TestBed.tick();

      expect(store.questionNumber()).toBe(2);
    });

    it('shows the next and the previous question', async () => {
      await loadExercise();

      store.showNextQuestion();
      expect(store.questionNumber()).toBe(2);
      expect(store.hasPreviousQuestion()).toBe(true);

      store.showPreviousQuestion();
      expect(store.questionNumber()).toBe(1);
    });

    it('stays on the first question', async () => {
      await loadExercise();

      store.showPreviousQuestion();

      expect(store.hasPreviousQuestion()).toBe(false);
      expect(store.questionNumber()).toBe(1);
    });

    it('stays on the last question', async () => {
      questionNumber.set(QUESTION_COUNT);
      await loadExercise();

      store.showNextQuestion();

      expect(store.hasNextQuestion()).toBe(false);
      expect(store.questionNumber()).toBe(QUESTION_COUNT);
    });

    it('shows the first question', async () => {
      questionNumber.set(3);
      await loadExercise();

      store.showFirstQuestion();

      expect(store.questionNumber()).toBe(1);
    });

    it('reports a question that is not in the exercise, once the file is loaded', async () => {
      questionNumber.set(QUESTION_COUNT + 1);
      initExercise();
      expect(store.isQuestionNotFound()).toBe(false);

      await serveExerciseFileRequest();

      expect(store.question()).toBeNull();
      expect(store.isQuestionNotFound()).toBe(true);
    });
  });
});
