---
paths:
  - 'src/app/**/*.ts'
---

# State management

Why a store: `docs/decisions/0002-ngrx-signal-store.md`.

- As soon as a component has state to manage (values that change over time and the rules to change them), move it into an NgRx Signal Store (`@ngrx/signals`) provided by the component (`providers: [XxxStore]`, one per instance) unless it must be shared. The component keeps only UI concerns (bindings, DOM events, focus).
- Store file next to the component: `<name>-store.ts`, exporting `XxxStore = signalStore(withState(...), withComputed(...), withMethods(...))`. Several concerns: one `signalStoreFeature` per concern, one file each named after its function (`withAnswer()` in `with-answer.ts`), all in a `<name>-store/` subfolder (`exercise-store/`).
- All the state lives in the store, including input data: a `signalMethod` of the store is called with the input signal in the component constructor (`this.store.setDate(this.date)`). Such state starts as `null`: handle it in the store's computed values, and narrow it once in the template with `@if (store.x(); as x)`.
- Exception: an `httpResource` that depends on an input is created by a store method called in `ngOnInit` (`this.store.loadExercise(this.date)`), because it reads the prerendered data only at creation.
- Change state only with `patchState` in short store methods; an updater `(state) => ({ … })` when the new value depends on the previous one. Members starting with `_` are private to the store (say so in a comment).
- Keep state transformations pure and predictable.
- Plain signals in a component only for purely visual details (e.g. a hover flag).
