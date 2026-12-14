---
paths:
  - 'src/**/*.ts'
---

# Angular

Project choices on top of current Angular practice (Angular 22, signals, standalone components, native control flow, `inject()`, strict TypeScript without `any`).

- Do NOT set `standalone: true` nor `changeDetection: ChangeDetectionStrategy.OnPush`: both are the default.
- Lazy-load every route, including the home page (`loadComponent`).
- `model()` for `[(prop)]`, `computed()` for derived values.
- Never import `CommonModule`.
- Services: each designed around a single responsibility; new singleton services use `@Service`, not `@Injectable({ providedIn: 'root' })`.
- Async data with `httpResource` and signals; an unavoidable Observable goes through `toSignal()`.
- Exercise files are loaded one at a time, on demand, with `httpResource` (never all at once). Exception: after the first render, `App` preloads the files of the 5 latest puzzles (ADR 0011).

## Prerendering (SSG)

Every route is prerendered at build time (`outputMode: "static"`, `app.routes.server.ts`); no Node server in production, `main.server.ts` / `app.config.server.ts` are only used at build time. Why: `docs/decisions/0001-static-site-generation.md`.

- Pages are rendered without a browser: `window`, `document` and `localStorage` do not exist there, and `new Date()` would return the build date.
- Access browser APIs only in `afterNextRender()` or behind `isPlatformBrowser()`, and render something sensible without them.
