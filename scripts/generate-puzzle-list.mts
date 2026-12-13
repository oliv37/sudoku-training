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

interface Puzzle {
  date: string;
  title: string;
  series: number[];
  moveCount: number;
  initDigits: string;
}

function readSeriesByDate(): Map<string, number[]> {
  const seriesByDate = new Map<string, number[]>();
  for (const fileName of readdirSync(DATA_FOLDER)) {
    const match = EXERCISE_FILE_NAME.exec(fileName);
    if (match === null) {
      continue;
    }
    const [, date, series] = match;
    const dateSeries = seriesByDate.get(date) ?? [];
    dateSeries.push(Number(series));
    seriesByDate.set(date, dateSeries);
  }
  return seriesByDate;
}

/** The number of moves and the thumbnail are those of the first series. */
function readPuzzle(date: string, series: number[]): Puzzle {
  const sortedSeries = [...series].sort((first, second) => first - second);
  const filePath = `${DATA_FOLDER}/exercises-${date}-${sortedSeries[0]}.json`;
  const file = JSON.parse(readFileSync(filePath, 'utf8')) as ExerciseFile;
  return {
    date,
    title: getTitle(date),
    series: sortedSeries,
    moveCount: file.exercises.length,
    initDigits: file.grid,
  };
}

function getTitle(date: string): string {
  return TITLE_FORMAT.format(new Date(`${date}T00:00:00Z`));
}

function readPuzzlesNewestFirst(): Puzzle[] {
  const seriesByDate = readSeriesByDate();
  const datesNewestFirst = [...seriesByDate.keys()].sort().reverse();
  return datesNewestFirst.map((date) => readPuzzle(date, seriesByDate.get(date) ?? []));
}

function getListFileContent(puzzles: Puzzle[]): string {
  const lines = puzzles.map((puzzle) => `  ${JSON.stringify(puzzle)}`);
  return `[\n${lines.join(',\n')}\n]\n`;
}

const puzzles = readPuzzlesNewestFirst();
writeFileSync(OUTPUT_FILE, getListFileContent(puzzles));
console.log(`${OUTPUT_FILE}: ${puzzles.length} puzzles`);
