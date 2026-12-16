---
paths:
  - 'src/app/**/*.ts'
---

# State management

Why a store: `docs/decisions/0002-ngrx-signal-store.md`.

- As soon as a component has state to manage (values that change over time and the rules to change them), move it into an NgRx Signal Store (`@ngrx/signals`) provided by the component (`providers: [XxxStore]`, one per instance) unless it must be shared. The component keeps only UI concerns (bindings, DOM events, focus).
- Store file next to the component: `<name>-store.ts`, exporting `XxxStore = signalStore(withState(...), withComputed(...), withMethods(...))`. Several concerns: one `signalStoreFeature` per concern, one file each named after its function (`withAnswer()` in `with-answer.ts`), all in a `<name>-store/` subfolder (`exercise-store/`).
- All the state lives in the store, including input data: the component passes its input signals to one init method of the store, called in `ngOnInit` (`this.store.initXxx({ xxx: this.xxx, yyy: this.yyy }, this.injector)`), because an `httpResource` reads the prerendered data only at creation. Such state starts as `null`: handle it in the store's computed values, and narrow it once in the template with `@if (store.x(); as x)`.
- The init method also takes the component's injector and gives it to everything it creates that follows a signal (`httpResource`, `signalMethod` called with a signal): they then live as long as the component, even if the store is provided higher up.
- Change state only with `patchState` in short store methods. When the new value depends on the previous one, read the previous one where it cannot be null (an updater `(state) => ({ … })`, or a computed value already checked), never through a `?? x` fallback. Members starting with `_` are private to the store.
- Keep state transformations pure and predictable.
- Plain signals in a component only for purely visual details (e.g. a hover flag).
