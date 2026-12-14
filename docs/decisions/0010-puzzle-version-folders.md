# 0010 — One folder per version of the files of a puzzle

Status: accepted.

## Context

The site will be hosted on GitHub Pages, which sends every file with `Cache-Control: max-age=600` and does not let us change it. The exercise files had no version in their path, unlike the code chunks. After a deployment, a browser could keep a regenerated file up to 10 minutes; and when the format changes with the code (e.g. 0007), an app could meet a format it does not read: the new app with an old file still cached, or an old app (a tab left open during the deployment, or an HTML page still cached) with a new file.

## Decision

- The files of a puzzle live in `public/data/puzzle/YYYY-MM-DD/vX_Y/`, X = format (major), Y = version of the files in that format (minor); the first is `v1_0` (the format of 0007). The file names keep their date (`exercises-YYYY-MM-DD-S.json`), easier to search.
- A published file is never changed: a new version of a puzzle republishes all its files in a new folder (`v1_1`). A new format is used for the puzzles published after it (`v2_0`): the older ones are not republished, so the app keeps a parser for each format, chosen from the major of `version`. The old folders stay.
- `generate-puzzle-list.mts` reads only the latest folder of each puzzle (versions compared as numbers: `v1_10` after `v1_9`) and writes it on the puzzle (`version`); `getExerciseFileUrl(puzzle, seriesNumber)` builds the URL from it.
- `_` rather than `.` in the folder names: no tool can take `.0` for an extension.
- Rejected: a hash of each file in its URL (`?v=<hash>`): the host ignores the query, so an old app would still get a new format. One folder per format only (`public/data/v1/`): a regenerated file could still show late.

## Consequences

- A URL always gives the same content: no browser or host cache can serve an old version, and an old app keeps reading the files it knows.
- The old versions stay in the repository and on the site; the files are small.
- A new version of a puzzle copies its unchanged files too.
- Every page knows the version of the puzzle it shows from `puzzle-list.json`, bundled with the code: run `pnpm generate-puzzle-list` after adding a version.
