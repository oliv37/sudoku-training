import { ApplicationRef, Injector, WritableSignal, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import exerciseFile from '../../../../public/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
import { ExerciseStore } from './exercise-store';

const DATE = '2026-12-12';
const EXERCISE_FILE_URL = '/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
const MOVE_COUNT = exerciseFile.exercises.length;
// Move 8: 6 steps, the animation lasts long enough to act in the middle of it.
const ANIMATED_MOVE_NUMBER = 8;
const ANIMATED_STEP_COUNT = 6;
const ONE_STEP_MOVE_NUMBER = 1;
const STEP_DELAY_MS = 600;

describe('ExerciseStore', () => {
  let store: InstanceType<typeof ExerciseStore>;
  let httpTesting: HttpTestingController;
  let date: WritableSignal<string>;
  let moveNumber: WritableSignal<number>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ExerciseStore, provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    date = signal(DATE);
    moveNumber = signal(1);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Created here, not in `beforeEach`: it reads the reduced motion setting once, at creation. */
  function initExercise(): void {
    store = TestBed.inject(ExerciseStore);
    store.initExercise({ date, seriesNumber: signal(1), moveNumber }, TestBed.inject(Injector));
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
      expect(store.moveCount()).toBe(MOVE_COUNT);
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
      expect(store.moveCount()).toBe(MOVE_COUNT);
    });
  });

  describe('moves', () => {
    it('starts at the move given', async () => {
      moveNumber.set(3);
      await loadExercise();

      expect(store.moveNumber()).toBe(3);
      expect(store.move()).toBe(store.exercise()?.moves[2]);
    });

    it('follows the move given', async () => {
      await loadExercise();

      moveNumber.set(2);
      TestBed.tick();

      expect(store.moveNumber()).toBe(2);
    });

    it('shows the next and the previous move', async () => {
      await loadExercise();

      store.showNextMove();
      expect(store.moveNumber()).toBe(2);
      expect(store.hasPreviousMove()).toBe(true);

      store.showPreviousMove();
      expect(store.moveNumber()).toBe(1);
    });

    it('stays on the first move', async () => {
      await loadExercise();

      store.showPreviousMove();

      expect(store.hasPreviousMove()).toBe(false);
      expect(store.moveNumber()).toBe(1);
    });

    it('stays on the last move', async () => {
      moveNumber.set(MOVE_COUNT);
      await loadExercise();

      store.showNextMove();

      expect(store.hasNextMove()).toBe(false);
      expect(store.moveNumber()).toBe(MOVE_COUNT);
    });

    it('shows the first move', async () => {
      moveNumber.set(3);
      await loadExercise();

      store.showFirstMove();

      expect(store.moveNumber()).toBe(1);
    });

    it('reports a move that is not in the exercise, once the file is loaded', async () => {
      moveNumber.set(MOVE_COUNT + 1);
      initExercise();
      expect(store.isMoveNotFound()).toBe(false);

      await serveExerciseFileRequest();

      expect(store.move()).toBeNull();
      expect(store.isMoveNotFound()).toBe(true);
    });
  });

  describe('solution', () => {
    function getExplanationText(): string | undefined {
      return store
        .solutionExplanation()
        ?.map(({ text }) => text)
        .join('');
    }

    it('is hidden at first', async () => {
      await loadExercise();

      expect(store.isSolutionVisible()).toBe(false);
      expect(store.solution()).toBeNull();
      expect(store.solutionExplanation()).toBeNull();
    });

    it('is the chain of the eliminated digit once shown, with its explanation', async () => {
      await loadExercise();

      store.showSolution();

      expect(store.isSolutionVisible()).toBe(true);
      expect(store.solution()).toBe(store.move()?.solution);
      expect(getExplanationText()).toBe('If R3C3 is 6, there is no 6 left in column 4.');
    });

    it('is hidden again on every new move', async () => {
      await loadExercise();
      store.showSolution();

      store.showNextMove();

      expect(store.isSolutionVisible()).toBe(false);
      expect(store.solution()).toBeNull();
    });

    it('has none once hidden again', async () => {
      await loadExercise();
      store.showSolution();

      store.hideSolution();

      expect(store.solution()).toBeNull();
      expect(store.solutionExplanation()).toBeNull();
    });
  });

  describe('solution steps', () => {
    async function loadAnimatedMove(): Promise<void> {
      moveNumber.set(ANIMATED_MOVE_NUMBER);
      await loadExercise();
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    }

    /** The effect of the animation runs on the tick. */
    function showSolution(): void {
      store.showSolution();
      TestBed.tick();
    }

    function waitForSteps(stepCount: number): void {
      vi.advanceTimersByTime(stepCount * STEP_DELAY_MS);
    }

    function finishAnimation(): void {
      waitForSteps(ANIMATED_STEP_COUNT);
    }

    it('draws nothing before the solution is shown', async () => {
      await loadAnimatedMove();

      expect(store.displayedSolution()).toBeNull();
      expect(store.solutionSteps()).toBeNull();
    });

    it('draws the hypothesis alone at once, then one step every 0.6 s, with the step buttons blocked', async () => {
      await loadAnimatedMove();

      showSolution();

      expect(store.animating()).toBe(true);
      expect(store.displayedSolution()?.currentStepNumber).toBe(0);
      expect(store.solutionSteps()).toMatchObject({
        currentStepNumber: 0,
        stepCount: ANIMATED_STEP_COUNT,
        hasPreviousStep: false,
        hasNextStep: false,
        canReplaySteps: false,
      });

      waitForSteps(1);
      expect(store.solutionSteps()?.currentStepNumber).toBe(1);
    });

    it('animates a chain of a single step too, from the hypothesis alone', async () => {
      moveNumber.set(ONE_STEP_MOVE_NUMBER);
      await loadExercise();
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });

      showSolution();
      expect(store.solutionSteps()?.currentStepNumber).toBe(0);

      waitForSteps(1);
      expect(store.animating()).toBe(false);
      expect(store.solutionSteps()?.currentStepNumber).toBe(1);
    });

    it('stops on the last step and frees the step buttons', async () => {
      await loadAnimatedMove();
      showSolution();

      finishAnimation();

      expect(store.animating()).toBe(false);
      expect(store.solutionSteps()).toMatchObject({
        currentStepNumber: ANIMATED_STEP_COUNT,
        hasPreviousStep: true,
        hasNextStep: false,
        canReplaySteps: true,
      });
    });

    it('ignores the previous and next steps while animating', async () => {
      await loadAnimatedMove();
      showSolution();
      waitForSteps(1);

      store.showPreviousStep();
      store.showNextStep();

      expect(store.solutionSteps()?.currentStepNumber).toBe(1);
    });

    it('goes back and forth one step at a time, between the hypothesis alone and the last step', async () => {
      await loadAnimatedMove();
      showSolution();
      finishAnimation();

      store.showNextStep();
      expect(store.solutionSteps()?.currentStepNumber).toBe(ANIMATED_STEP_COUNT);

      for (let stepCount = 0; stepCount < ANIMATED_STEP_COUNT; stepCount++) {
        store.showPreviousStep();
      }
      expect(store.solutionSteps()?.currentStepNumber).toBe(0);

      store.showPreviousStep();
      expect(store.solutionSteps()?.currentStepNumber).toBe(0);

      store.showNextStep();
      expect(store.solutionSteps()?.currentStepNumber).toBe(1);
    });

    it('replays the steps from the hypothesis alone', async () => {
      await loadAnimatedMove();
      showSolution();
      finishAnimation();

      store.replaySteps();

      expect(store.animating()).toBe(true);
      expect(store.solutionSteps()?.currentStepNumber).toBe(0);

      finishAnimation();
      expect(store.solutionSteps()?.currentStepNumber).toBe(ANIMATED_STEP_COUNT);
    });

    it('stops the animation when the solution is hidden again', async () => {
      await loadAnimatedMove();
      showSolution();

      store.hideSolution();
      TestBed.tick();
      finishAnimation();

      expect(store.animating()).toBe(false);
      expect(store.displayedSolution()).toBeNull();
    });

    it('stops the animation on another move', async () => {
      await loadAnimatedMove();
      showSolution();

      store.showNextMove();
      TestBed.tick();
      finishAnimation();

      expect(store.animating()).toBe(false);
      expect(store.displayedSolution()).toBeNull();
      expect(store.currentStepNumber()).toBeNull();
    });

    describe('when the system asks for reduced motion', () => {
      beforeEach(() => {
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }));
      });

      it('draws every step at once', async () => {
        await loadAnimatedMove();

        showSolution();

        expect(store.canAnimateSteps).toBe(false);
        expect(store.animating()).toBe(false);
        expect(store.solutionSteps()?.currentStepNumber).toBe(ANIMATED_STEP_COUNT);
      });

      it('ignores the replay', async () => {
        await loadAnimatedMove();
        showSolution();

        store.replaySteps();

        expect(store.animating()).toBe(false);
        expect(store.solutionSteps()?.currentStepNumber).toBe(ANIMATED_STEP_COUNT);
      });
    });
  });
});
