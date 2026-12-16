# 0012 — Dependencies updated by Renovate

Status: accepted.

## Context

Dependencies and GitHub Actions were updated by hand, when someone thought of it. Security fixes could wait for months, and an npm package can be compromised then pulled within days.

## Decision

Renovate (GitHub app, config in `.github/renovate.json`) opens the update pull requests.

- One pull request per ecosystem (Angular and what follows its major version, lint and format, tests, styles, Node and pnpm, GitHub Actions); a major update stays in its own pull request.
- Opened on Monday morning, only for versions published at least 3 days ago; a security fix bypasses both. The lockfile is refreshed on the same schedule, for transitive dependencies.
- No automerge: every update is reviewed like the rest of the code, and CI runs on the Renovate branch.
- GitHub Actions are pinned by SHA, kept current by Renovate.
- Rejected: Dependabot, whose groups and schedules are less configurable.

## Consequences

- An Angular major update only bumps versions: its migrations (`ng update`) are run by hand on that branch.
- Renovate's dependency dashboard (a GitHub issue) lists pending and postponed updates.
