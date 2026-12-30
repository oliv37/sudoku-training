# Sudoku Training

Angular web app to train at sudoku with exercises taken from real puzzles already solved (level 13, magazine): at key moments of a solve, the user looks for the right deduction, then the app shows the reasoning. Today's exercise: find which candidate of the green start cell leads to a contradiction in the red zone (so it can be eliminated). The exercise files (one JSON per series of a puzzle) come from a tool outside this project.

## Product principle

- Navigation must feel instant, YouTube-like: the user should never feel a page change. Every feature plans its cache, preload and placeholder (skeleton placed like the content, no empty flash, no layout shift).

## Where to look

- Product vision and next steps (what is not built yet): `docs/roadmap.md`.
- Product spec of what is built, one file per screen or subject: `docs/spec/`. Read the relevant file before working on a feature.
- Why things are the way they are: `docs/decisions/`, one ADR per decision (`NNNN-short-title.md`: Context, Decision, Consequences). An ADR is kept current like the rest of the docs: edit it when its decision changes or a part of it no longer helps (history of a migration, removed code), delete it when it no longer helps at all (it stays in the git history).
- Open questions and known gaps: `docs/open-points/`.
- Code conventions: `.claude/rules/` (loaded with the files they apply to). Domain rules: `src/app/<domain>/CLAUDE.md`.

## Working agreement

- Do not make design, product or code-structure choices on your own (naming, where state lives, how to split a component…): when something is ambiguous, several options are reasonable, or you are unsure what the user prefers, ask first.
- Commits: Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`…), subject line only, plus the `Co-Authored-By` trailer (keep it). Commit only when the user explicitly asks, for that change: the user reviews all the code first. A plan that mentions commits, or a "go" on that plan, is not a commit request.
- Small steps: the user reviews every change, so a commit stays under ~20 changed files. Before a refactor, a big task or any change that will touch many files, stop and propose splitting it into small tasks (one commit each), even if the user did not ask; start only once they agree.
- After a feature, update the spec files it changes, and remove from `docs/roadmap.md` what is now built.
- A fact is written in one place only: the spec says what the app does, an ADR why, `.claude/rules/` how to code, a domain `CLAUDE.md` the pitfalls of its code. Elsewhere, link to it. No function or input names in the spec. After a feature, prefer editing or removing a line to adding one.
- Before shortening a doc or a rule file, list each rule that would disappear and let the user decide: never drop one as "generic".
- Hooks run the checks: fix what lint or tests report (ask first if a fix changes behavior or a rule seems wrong). Never bypass a git hook (`--no-verify`).
- Comments: none by default, in every file (code, templates, config, hooks, CI). Add one only when the code cannot say it (`.claude/rules/code-readability.md`); a change the user asks for does not need a comment explaining it.
- Edit files with the Edit / Write tools, not with shell commands (`sed`, heredoc…): only those trigger the formatting hook.
- While working on a feature, run only the related specs (`pnpm test --include=src/app/grid`, `--filter=<regex>` for test names); the pre-push hook runs them all. After a small template or style tweak, run nothing: say what changed.
- After moving or renaming files, check that the app compiles (`npx tsc -p tsconfig.app.json --noEmit`, or the dev server logs): lint passing does not prove it.
- A snapshot that changes: read its `git diff`; a run must write and remove no snapshot unless intended (a renamed test name leaves a "written" + "obsolete" pair).
- Never read the large files whole: a snapshot (`__snapshots__/`), read its `git diff`; an exercise file (`public/data/`), query it with `jq`.

## Tooling

- Node version: `.tool-versions`, read by mise (on the user's machine), the CI and Renovate.
- `pnpm start` (dev server), `pnpm build` (prerendered static output in `dist/sudoku-training/browser`), `pnpm test` (Vitest), `pnpm lint` (ESLint, config in `eslint.config.js`), `pnpm format` / `pnpm format:check` (Prettier, whole project).
- Git hooks (`.githooks/`, enabled by `pnpm install`): `commit-msg` checks the message with commitlint (Conventional Commits, `commitlint.config.js`); `pre-push` runs format check, lint, then tests.
- Claude Code hook (`.claude/settings.json`): Prettier formats every file after an Edit / Write (`.prettierignore` excludes the exercise data).
- CI (`.github/workflows/ci.yml`): format check, lint, Knip (`pnpm knip`: unused files, exports and dependencies), test and build on every push, on any branch. Knip does not run on the user's machine (its native parser needs a CPU with AVX2): read its report in CI.
- Renovate (`.github/renovate.json`): weekly dependency update pull requests ([ADR 0012](docs/decisions/0012-renovate.md)).
- CodeQL (GitHub default setup, no workflow file): scans the code and the workflows on every push to `main`, every pull request and weekly; results in the Security tab.

## Vocabulary

- "puzzle": a magazine puzzle, the problem to solve; each of its exercise files holds questions taken from it ([docs/spec/data-format.md](docs/spec/data-format.md)). "grid": the 9×9 drawing (`src/app/grid/`).
- Coordinates: 0..8 `[row, col]` internally, displayed as `RxCy` (1..9).
