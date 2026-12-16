# Project tooling still to set up

In place: see the Commands section of `CLAUDE.md`. Each item below is a small task of its own (one commit), most useful first.

## Security

- pnpm supply-chain settings in `pnpm-workspace.yaml` (`minimumReleaseAge`): a manual `pnpm add` / `pnpm update` then follows the same 3-day delay as Renovate (today passed by hand with `--config.minimum-release-age`).
- Check the GitHub workflows with `zizmor` (or OpenSSF Scorecard).
- CodeQL: low priority, static site with no backend.
- Security headers (CSP…): depend on the static host, not chosen yet.

## Non-regression

- Playwright end-to-end tests on the built site: navigation, preload, no empty flash nor layout shift (product principle). Check first that its browsers run on the user's machine (CPU without AVX2, as for Knip).
- AXE checks in those tests (`@axe-core/playwright`): see "No AXE audit" in the [README](README.md).
- Visual tests: see the point in the [README](README.md).
- Test coverage report (`@vitest/coverage-v8`) to see the untested code.
- Lighthouse CI: performance and accessibility scores on every push.

## Smaller items

- A `.node-version` file read by the CI and the local tools, instead of the Node version written in `ci.yml`.
