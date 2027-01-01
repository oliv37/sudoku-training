# 0012 — Dependencies updated by Renovate

Status: accepted.

## Context

Dependencies and GitHub Actions were updated by hand, when someone thought of it. Security fixes could wait for months, and an npm package can be compromised then pulled within days.

## Decision

Renovate (GitHub app, config in `.github/renovate.json`) opens the update pull requests.

- One pull request per ecosystem (Angular and what follows its major version, lint and format, tests, styles, Node and pnpm, GitHub Actions); a major update stays in its own pull request, opened only once approved in the dependency dashboard (e.g. TypeScript 7 while Angular accepts only 6.0).
- Opened on Friday morning, only for versions published at least 3 days ago; a security fix bypasses both. The lockfile is refreshed on the same schedule, for transitive dependencies.
- A manual `pnpm add` / `pnpm update` follows the same 3-day delay (`minimumReleaseAge` in `pnpm-workspace.yaml`, in minutes).
- The lockfile refresh gets its 3-day delay from pnpm only: Renovate sees no release date for it and would keep its `renovate/stability-days` check pending forever, so its own delay is off for `lockFileMaintenance`.
- Exact versions in `package.json` (`:pinAllExceptPeerDependencies`, as Renovate advises for an app; `savePrefix: ''` for a manual `pnpm add`): it says what is installed, and every update changes it, not only the lockfile. The preset also pins Node in `.tool-versions` (the same version locally and in CI) and the version comment of the GitHub Actions.
- No automerge: every update is reviewed like the rest of the code, and CI runs on the Renovate branch.
- GitHub Actions are pinned by SHA, kept current by Renovate.
- Rejected: Dependabot, whose groups and schedules are less configurable.

## Consequences

- An Angular major update only bumps versions: its migrations (`ng update`) are run by hand on that branch.
- Renovate's dependency dashboard (a GitHub issue) lists pending and postponed updates; a major update waits there until its box is ticked.
- On the Mend portal, the repository needs "Automated PRs" ticked: without it, Renovate runs silently and creates nothing.
