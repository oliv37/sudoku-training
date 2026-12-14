# 0009 — Data files kept for the whole visit by an HTTP interceptor

Status: accepted.

## Context

Each page creates its own `Exercise`, its own store and its own `httpResource`. Going from the home page to an exercise page and back loaded the file again: the exercise area stayed empty while it loaded, then the grid appeared at once (a flash). The replay and play parts will load files of their own, and may read the same file as another part (e.g. the starting grid).

## Decision

`dataFileCacheInterceptor` (`src/app/data/data-file-cache.ts`) keeps the response of every `GET /data/…` request in `DataFileCache`, a root service, for the whole visit: a later request for the same file is answered from memory, a request still in flight is shared, a failed one is forgotten.

- The raw response is kept, not the parsed object: each domain keeps its own `httpResource` and its own parser, and two domains may read the same file differently.
- Rejected: a cache of `httpResource`s per file type (one per domain, keyed by file and parser); importing the files in the code (bundle growing with each puzzle, or an `import()` per file to wait for before the page, with no data in the prerendered page).

## Consequences

- Stores and components do not change: a domain that loads a file from `/data/` gets the cache for free.
- `httpResource` always resolves through a `Promise`: an answer from the cache arrives just after the first render, within the same task, so no empty state is painted.
- A file read from the prerendered page (hydration) sends no request, so it is not kept: the next page that needs it requests it once.
- No size limit: the files weigh a few KB.
