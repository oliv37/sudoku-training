import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const DATA_FOLDER = 'public/data';
const OUTPUT_FILE = 'src/app/puzzle/puzzle-list.json';
const PUZZLE_FILE_NAME = /^exercices-(\d{4}-\d{2}-\d{2})\.json$/;
const TITLE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

interface PuzzleFile {
  exos: { vals: number[] }[];
}

interface Puzzle {
  date: string;
  title: string;
  moveCount: number;
  initDigits: string;
}

function readPuzzleDatesNewestFirst(): string[] {
  const dates: string[] = [];
  for (const fileName of readdirSync(DATA_FOLDER)) {
    const match = PUZZLE_FILE_NAME.exec(fileName);
    if (match !== null) {
      dates.push(match[1]);
    }
  }
  return dates.sort().reverse();
}

function readPuzzle(date: string): Puzzle {
  const filePath = `${DATA_FOLDER}/exercices-${date}.json`;
  const file = JSON.parse(readFileSync(filePath, 'utf8')) as PuzzleFile;
  return {
    date,
    title: getTitle(date),
    moveCount: file.exos.length,
    initDigits: file.exos[0].vals.join(''),
  };
}

function getTitle(date: string): string {
  return TITLE_FORMAT.format(new Date(`${date}T00:00:00Z`));
}

function getListFileContent(puzzles: Puzzle[]): string {
  const lines = puzzles.map((puzzle) => `  ${JSON.stringify(puzzle)}`);
  return `[\n${lines.join(',\n')}\n]\n`;
}

const puzzles = readPuzzleDatesNewestFirst().map(readPuzzle);
writeFileSync(OUTPUT_FILE, getListFileContent(puzzles));
console.log(`${OUTPUT_FILE}: ${puzzles.length} puzzles`);
