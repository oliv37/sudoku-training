# 0001 — Static site generation

Status: accepted.

## Context

The content (puzzles, questions, solutions) only changes when an exercise file is added; nothing is computed per user on a server.

## Decision

`outputMode: "static"`: every route is prerendered at build time (`app.routes.server.ts`). No Node server in production; `main.server.ts` / `app.config.server.ts` are only used by the build.

## Consequences

- SEO: crawlers get the full HTML of each page.
- Faster first display: the pages are already built, served as static files.
- The code runs once without a browser at build time: browser APIs only in `afterNextRender()` or behind `isPlatformBrowser()` (`.claude/rules/angular.md`).
- Every route must be known at build time: a route with a parameter must list its values for the build.
