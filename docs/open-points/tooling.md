# Project tooling still to set up

In place: see the Tooling section of `CLAUDE.md`. Each item below is a small task of its own (one commit), most useful first.

## Security

- Check the GitHub workflows with `zizmor` (or OpenSSF Scorecard), together with the deployment workflow: the CI today has no secret and a read-only token.
- Security headers (CSP…): depend on the static host, not chosen yet.

## Non-regression

- Playwright end-to-end tests on the built site: navigation, preload, no empty flash nor layout shift (product principle). Check first that its browsers run on the user's machine (CPU without AVX2, as for Knip).
- AXE checks in those tests (`@axe-core/playwright`): see "No AXE audit" in the [README](README.md).
- Visual tests: see the point in the [README](README.md).
- Test coverage report (`@vitest/coverage-v8`) to see the untested code.
- Lighthouse CI: performance and accessibility scores on every push.
