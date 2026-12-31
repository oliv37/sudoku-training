# Playwright end-to-end tests

Not set up yet: what to know before the setup.

## Verified

- Playwright's Chromium (headless shell) and Firefox run on the user's machine, whose CPU has no AVX2 (checked on 2026-12-31).

## How it would run

- Its own command (e.g. `pnpm e2e`), apart from `pnpm test` (Vitest).
- Headless by default: no window, but the same rendering, so screenshots and element positions work. `--headed` or `--ui` only to watch a test while debugging.
- On the built site, not `ng serve`: prerendering, hydration and the file of the first page read from the page (ADR 0011) exist only in the build. `webServer` in the Playwright config starts a static server on `dist/sudoku-training/browser`, waits for its URL, runs the tests, then stops it. Fixed port other than 4200 (the dev server), the same in the command, `url` and `baseURL`; `reuseExistingServer` outside the CI.
- The report (`playwright-report/`) and results (`test-results/`) are not committed: in `.gitignore` and `.prettierignore`. In the CI, uploaded as an artifact when a test fails. Only the reference images of visual tests would be committed.
- Traces (every step with the page, network and console, replayed with `playwright show-trace`): `trace: 'on-first-retry'` records only the first retry of a failed test, so nothing without `retries` (local runs): there, `retain-on-failure` or `--trace on`.

## To decide

- Browsers: Chromium alone at first. Firefox and WebKit multiply the run time, and WebKit on Linux is not Safari.
- Static server: it must behave like the future host, especially for an unknown URL (see "Not-found page" in the [README](README.md)).
- CI only, or also in the pre-push hook (slow on the user's machine: build, 2 cores).
- Build in the `webServer` command (always up to date, slower) or serve the last build.
- Test data: the 5 latest puzzles change with each new file in `public/data/`. Target a puzzle by its date, or serve fixed files with `page.route`.

## What to test

- Navigation between moves, series and pages, and the URL.
- Preload: `/data/` requests after the first page, none when opening a preloaded puzzle.
- Skeleton placed like the content: response delayed with `page.route`, positions compared.
- No empty flash (`MutationObserver` in the page) and no layout shift (CLS from a `PerformanceObserver`, Chromium only).
- AXE on every page (see [tooling](tooling.md)).

## Setup steps (one commit each)

1. Install, config, static server and one test opening the home page, run locally.
2. Tooling: tsconfig, ESLint (`eslint-plugin-playwright`), Knip, Prettier, `.gitignore`.
3. CI step, report as an artifact.
4. Navigation and preload tests.
5. Skeleton, empty flash and layout shift tests.
6. AXE.

## Pitfalls

- Each Playwright version expects its own browser versions: a Renovate update makes the CI download them again (about 150 MB each).
- Reference screenshots depend on the OS and fonts: generate them in the same environment as the CI (Playwright Docker image of the same version), animations off (`reducedMotion: 'reduce'`).
- Conventions to write in `.claude/rules/` at setup: locators by role first (`data-testid` last, never a style class), no `waitForTimeout` (assertions that wait), independent tests, `forbidOnly` and `retries` in the CI only.
