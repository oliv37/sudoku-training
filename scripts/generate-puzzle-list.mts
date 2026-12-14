import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const PUZZLE_FOLDER = 'public/data/puzzle';
const OUTPUT_FILE = 'src/app/puzzle/puzzle-list.json';
const DATE_FOLDER_NAME = /^\d{4}-\d{2}-\d{2}$/;
const VERSION_FOLDER_NAME = /^v(\d+)_(\d+)$/;
const EXERCISE_FILE_NAME = /^exercises-\d{4}-\d{2}-\d{2}-(\d+)\.json$/;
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
  version: string;
  series: PuzzleSeries[];
  initDigits: string;
}

interface VersionFolder {
  name: string;
  major: number;
  minor: number;
}

function readDatesNewestFirst(): string[] {
  const dates = readdirSync(PUZZLE_FOLDER).filter((name) => DATE_FOLDER_NAME.test(name));
  return dates.sort().reverse();
}

/** Compared as numbers: v10_0 comes after v2_3. */
function findLatestVersionFolder(date: string): VersionFolder {
  const versionFolders = readdirSync(`${PUZZLE_FOLDER}/${date}`)
    .map(toVersionFolder)
    .filter((versionFolder) => versionFolder !== null);
  if (versionFolders.length === 0) {
    throw new Error(`${PUZZLE_FOLDER}/${date}: no version folder (v1_0…)`);
  }
  versionFolders.sort(compareVersionFolders);
  return versionFolders[versionFolders.length - 1];
}

function toVersionFolder(name: string): VersionFolder | null {
  const match = VERSION_FOLDER_NAME.exec(name);
  if (match === null) {
    return null;
  }
  return { name, major: Number(match[1]), minor: Number(match[2]) };
}

function compareVersionFolders(first: VersionFolder, second: VersionFolder): number {
  if (first.major !== second.major) {
    return first.major - second.major;
  }
  return first.minor - second.minor;
}

function readSeriesNumbers(folderPath: string): number[] {
  const seriesNumbers: number[] = [];
  for (const fileName of readdirSync(folderPath)) {
    const match = EXERCISE_FILE_NAME.exec(fileName);
    if (match !== null) {
      seriesNumbers.push(Number(match[1]));
    }
  }
  return seriesNumbers.sort((first, second) => first - second);
}

function readExerciseFile(folderPath: string, date: string, seriesNumber: number): ExerciseFile {
  const filePath = `${folderPath}/exercises-${date}-${seriesNumber}.json`;
  return JSON.parse(readFileSync(filePath, 'utf8')) as ExerciseFile;
}

/** Only the latest version is read; the thumbnail is the starting grid of the first series. */
function readPuzzle(date: string): Puzzle {
  const versionFolder = findLatestVersionFolder(date);
  const folderPath = `${PUZZLE_FOLDER}/${date}/${versionFolder.name}`;
  const seriesNumbers = readSeriesNumbers(folderPath);
  const files = seriesNumbers.map((seriesNumber) =>
    readExerciseFile(folderPath, date, seriesNumber),
  );
  return {
    date,
    title: getTitle(date),
    version: versionFolder.name,
    series: seriesNumbers.map((seriesNumber, index) => ({
      number: seriesNumber,
      questionCount: files[index].exercises.length,
    })),
    initDigits: files[0].grid,
  };
}

function getTitle(date: string): string {
  return TITLE_FORMAT.format(new Date(`${date}T00:00:00Z`));
}

function getListFileContent(puzzles: Puzzle[]): string {
  const lines = puzzles.map((puzzle) => `  ${JSON.stringify(puzzle)}`);
  return `[\n${lines.join(',\n')}\n]\n`;
}

const puzzles = readDatesNewestFirst().map(readPuzzle);
writeFileSync(OUTPUT_FILE, getListFileContent(puzzles));
console.log(`${OUTPUT_FILE}: ${puzzles.length} puzzles`);
