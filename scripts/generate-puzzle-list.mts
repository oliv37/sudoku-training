import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const DATA_FOLDER = 'public/data';
const OUTPUT_FILE = 'src/app/puzzle/puzzle-list.json';
const EXERCISE_FILE_NAME = /^exercises-(\d{4}-\d{2}-\d{2})-(\d+)\.json$/;
const TITLE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

interface ExerciseFile {
  grid: string;
  exercises: unknown[];
}

interface PuzzleSeries {
  number: number;
  questionCount: number;
}

interface Puzzle {
  date: string;
  title: string;
  series: PuzzleSeries[];
  initDigits: string;
}

function readSeriesNumbersByDate(): Map<string, number[]> {
  const seriesNumbersByDate = new Map<string, number[]>();
  for (const fileName of readdirSync(DATA_FOLDER)) {
    const match = EXERCISE_FILE_NAME.exec(fileName);
    if (match === null) {
      continue;
    }
    const [, date, seriesNumber] = match;
    const dateSeriesNumbers = seriesNumbersByDate.get(date) ?? [];
    dateSeriesNumbers.push(Number(seriesNumber));
    seriesNumbersByDate.set(date, dateSeriesNumbers);
  }
  return seriesNumbersByDate;
}

function readExerciseFile(date: string, seriesNumber: number): ExerciseFile {
  const filePath = `${DATA_FOLDER}/exercises-${date}-${seriesNumber}.json`;
  return JSON.parse(readFileSync(filePath, 'utf8')) as ExerciseFile;
}

/** The thumbnail is the starting grid of the first series. */
function readPuzzle(date: string, seriesNumbers: number[]): Puzzle {
  const sortedNumbers = [...seriesNumbers].sort((first, second) => first - second);
  const files = sortedNumbers.map((seriesNumber) => readExerciseFile(date, seriesNumber));
  return {
    date,
    title: getTitle(date),
    series: sortedNumbers.map((seriesNumber, index) => ({
      number: seriesNumber,
      questionCount: files[index].exercises.length,
    })),
    initDigits: files[0].grid,
  };
}

function getTitle(date: string): string {
  return TITLE_FORMAT.format(new Date(`${date}T00:00:00Z`));
}

function readPuzzlesNewestFirst(): Puzzle[] {
  const seriesNumbersByDate = readSeriesNumbersByDate();
  const datesNewestFirst = [...seriesNumbersByDate.keys()].sort().reverse();
  return datesNewestFirst.map((date) => readPuzzle(date, seriesNumbersByDate.get(date) ?? []));
}

function getListFileContent(puzzles: Puzzle[]): string {
  const lines = puzzles.map((puzzle) => `  ${JSON.stringify(puzzle)}`);
  return `[\n${lines.join(',\n')}\n]\n`;
}

const puzzles = readPuzzlesNewestFirst();
writeFileSync(OUTPUT_FILE, getListFileContent(puzzles));
console.log(`${OUTPUT_FILE}: ${puzzles.length} puzzles`);
