# 0002 — Component state in an NgRx Signal Store

Status: accepted.

## Context

The exercise screen has state with rules (current question, solution visible or not, shown step, animation). Kept in the component, it mixes these rules with bindings, DOM events and focus.

## Decision

As soon as a component has state to manage, it moves into an NgRx Signal Store (`@ngrx/signals`) provided by the component, one per instance; one `signalStoreFeature` per concern. Details: `.claude/rules/state.md`.

## Consequences

- Lighter components: they keep only UI concerns (bindings, DOM events, focus).
- The state rules are short `patchState` methods and pure computed values, testable without the DOM.
- Children stay presentational: the parent connects them to its store.
