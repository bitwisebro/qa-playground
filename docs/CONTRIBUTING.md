# Contributing

This repository is a test fixture. That makes one rule more important than usual: a change that makes the site harder to test is a regression, even if it looks better.

## Checklist for any change

Before opening a pull request, confirm:

- [ ] `npm run build` passes.
- [ ] `npm run test:e2e:chromium` passes.
- [ ] New interactive elements have a stable `data-testid`.
- [ ] Any new behaviour is written into the module's assertion contract.
- [ ] Any artificial delay is documented on the page with its duration.
- [ ] `npm run shots` shows no layout break at 1440, 768 or 390 px.
- [ ] Nothing is time dependent in a way a test cannot control.

## Adding a module

1. Add the entry to `src/content/modules.ts` with tier, path, summary and skills. The overview reads from this file, so it is the only place a module needs to be registered for the index.
2. Add the challenge list to `src/content/challenges.ts`. Module files stay focused on the demo.
3. Create `src/modules/<slug>/` with the page component, using `ModulePage` so the breadcrumb, heading and assertion contract match every other module. Keep any state helpers beside it.
4. Add the route in `src/App.tsx`.
5. Publish an assertion contract on the page: what the module guarantees, the exact strings, and the test ids.
6. Add reference tests in `tests/e2e/<slug>.spec.ts` covering the happy path, each validation branch, and one persistence behaviour. Mark exactly one test per spec `@smoke`, because the live smoke workflow runs only that subset.
7. If the page is clean, add it to the clean-route list in `tests/e2e/a11y.spec.ts`. The Accessibility Lab is the only exception.
8. Run the suite and the screenshots.

## Conventions

**Test ids.** Kebab case, prefixed by group, unique per page. `field-email`, `error-email`, `row-edit-7`. Never derive one from an index that can change, except where index-based selection is the lesson.

**Determinism.** Generate data from a fixed seed. Never assert on the current date, a random value, or a timestamp. If something must be slow, name the duration in the page copy.

**Native dialogs.** Only the Web Elements module may call `alert`, `confirm` or `prompt`. Everywhere else, use in-page notices so specs do not need dialog handlers.

**Defects.** Clean modules must stay clean. If you want to demonstrate a bug, it belongs in the Bug Zone and in the known defects catalogue. Export it from `src/modules/bug-zone/defects.ts` so the page and the spec read the same list.

**Network.** The deployed site is static. Fixtures live in `public/api/` and the only writable target is `scripts/mock-api.mjs`, bound to `127.0.0.1`. Do not add endpoints that imply the hosted site persists data.

**Copy.** British or American spelling, consistently. No em dashes or en dashes in site content, no emoji, no invented testimonials, statistics or customer logos.

## Architecture notes

- `ResetProvider` keeps a `resetKey` and uses it as a React key on the routed content. Clearing storage alone is not enough, because components hold state in memory. A reset therefore behaves like a fresh load without changing the URL.
- `window.qa` is installed by `ResetProvider` and removed on unmount. It is the documented automation surface. Do not add ad hoc test hooks elsewhere.
- `StrictMode` is intentionally off. Its development-only double render makes effect timing harder to reason about, and timing is part of this site's contract.
- Storage is namespaced: `qap:data:` is cleared by reset, `qap:pref:` survives. New persisted data must use the right prefix.
- The theme does not follow `prefers-color-scheme`. Light is the default and dark is an explicit choice, so screenshots do not depend on the machine.

## Deployment

Pages deploys the `dist/` artifact from the `Deploy to GitHub Pages` workflow. Three things are easy to break:

1. **The base path.** `vite.config.ts` sets `base: '/qa-playground/'`. Absolute asset paths and hardcoded `/` links will work in dev and break live.
2. **Deep links.** `public/404.html` forwards unknown paths back to the app when a hard refresh lands outside `/qa-playground/`. Its script hardcodes the base path. Change both together.
3. **The Pages source.** In repository settings, Pages must build from GitHub Actions. Branch deployment would publish source files instead of the bundle, and the app would not boot.

Bump the `?v=` query on assets only if you see stale caching, and keep it consistent with the deployment.

The `E2E` workflow is manual-only to save free-tier minutes: trigger it from the Actions tab (`gh workflow run e2e.yml`) before a release. It fans out to one job per browser with 4 Playwright workers each; the Deploy workflow still publishes automatically on push.

## Screenshots

`npm run shots` writes full-page screenshots to `shots/`, which is gitignored. It expects a preview server on port 4173, so run `npm run preview` in another terminal, or let the Playwright suite start one first.
