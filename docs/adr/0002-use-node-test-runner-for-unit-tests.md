# 2. Use the Node.js built-in test runner for unit tests

Date: 2026-12-09

## Status

Proposed

## Context

The project (Nuxt 3, SSR, content from Contentful) had no automated tests and no test tooling. The SEO work adds logic whose failure is silent in production: JSON-LD graphs, project URL derivation and sitemap generation. A wrong slug or an unescaped value does not break the page; it only degrades indexing weeks later in Google Search Console.

The project is small, maintained by one developer, and has no CI pipeline. Adding tooling must not add install weight or configuration to maintain.

## Decision

We will write unit tests with the Node.js built-in test runner (`node:test` and `node:assert/strict`), run with `yarn test` (`node --test tests/`).

Logic worth testing lives in plain ES modules under `utils/` with no Nuxt runtime dependency, so tests import it directly. Nuxt-specific glue (composables calling `useHead`, pages, server routes) stays thin and is verified by building the app and inspecting the rendered HTML.

## Options considered

### Option A — `node:test` (built-in)
- Pros: zero dependencies, zero configuration, ships with the Node version already required by Nuxt; native ES module support matches `"type": "module"`.
- Cons: no Vue component mounting, no Nuxt auto-imports in tests, fewer reporters and mocking helpers than dedicated frameworks.

### Option B — Vitest with `@nuxt/test-utils`
- Pros: can mount components and run code inside a Nuxt environment (auto-imports, `useState`); rich watch mode and mocking.
- Cons: adds several dev dependencies and a config file; `@nuxt/test-utils` versions are tied to the Nuxt version (3.8 here), which adds upgrade friction for a project without CI.

### Option C — No automated tests
- Pros: no cost.
- Cons: regressions in structured data or the sitemap stay invisible until Search Console reports them.

## Consequences

### Positive
- `yarn test` runs the 9 SEO unit tests in under 100 ms with no install step.
- Pure logic in `utils/` is reusable from pages, composables and Nitro server routes alike.

### Negative
- Component and page behaviour is not covered by automated tests; it relies on a local production build check.
- If component testing becomes necessary, this decision must be superseded (likely by Option B).

### Neutral
- Tests live in `tests/` and are named `*.test.js`.

## References
- https://nodejs.org/api/test.html
- https://nuxt.com/docs/getting-started/testing
