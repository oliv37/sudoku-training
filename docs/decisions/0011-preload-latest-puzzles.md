# 0011 — The files of the 5 latest puzzles preloaded by `App`

Status: accepted.

## Context

The data file cache (0009) keeps a file only once something requested it: the first visit of a puzzle still shows the skeleton while its file loads, and the file of the first page shown is read from the prerendered page without a request, so it is not kept. Most visits go to the latest puzzles.

## Decision

- `getPuzzleFileUrls(puzzle)` (`puzzle-utils.ts`) lists every file of a puzzle: today the exercise file of each series, later its other files (replay…).
- `DataFileCache.preloadFile(url)` loads one data file of any kind (it throws for a URL outside `/data/`); a file already in the cache is not requested again, a failed preload is ignored (the page requests the file again).
- `App` preloads every file of the 5 latest puzzles (`PRELOADED_PUZZLE_COUNT`) in `afterNextRender`, whatever the first page shown: never during prerender, or the files would be copied into every page.

## Consequences

- The latest puzzles show no skeleton once the preload is done.
- The file of the first page shown is kept too: during hydration, Angular answers its preload from the prerendered page, without a request.
- A few small files loaded after each first page, even if the user looks at one puzzle only; a few hundred KB at most in the cache.
- An older puzzle still loads on demand.
