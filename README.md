# QA Playground

A static site for practising test automation. Selectors are stable, delays are declared, data is seeded, and one call resets everything.

Live: <https://bitwisebro.github.io/qa-playground/>

## Status

Phase P0 is shipped: the application shell, reset contract, design system, Forms Lab, the reference Playwright suite and the Pages pipeline. Later phases add the remaining modules listed in the overview page.

## Run it locally

```bash
npm install
npm run dev
```

The dev server is at <http://localhost:5173/qa-playground/>. The `/qa-playground/` prefix is deliberate: dev, preview and production all use the same base path, so a path bug cannot hide until deploy.

Requires Node 20.19 or newer.

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type check, then build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | TypeScript only |
| `npm run test:e2e` | Playwright suite against the production build |
| `npm run test:e2e:chromium` | Same suite, one browser, faster locally |
| `npm run shots` | Screenshots of every page at 1440, 768 and 390 px |

Install browsers once with `npx playwright install chromium`. CI installs Chromium, Firefox and WebKit.

## The contract

1. **Stable selectors.** Every meaningful element has a `data-testid` that does not change between releases. Ids and names are stable too.
2. **Declared behaviour.** Each module publishes the behaviour it guarantees, including exact validation messages.
3. **Deterministic data.** Seed data comes from a fixed seed, so runs are identical across machines.
4. **One reset.** `window.qa.reset()` clears every `qap:data:` key and remounts the module. Preferences survive.
5. **Quarantined defects.** Deliberate bugs live in one catalogued area, never spread through clean modules.

## State

- `qap:data:*` holds playground data. Cleared by the reset control, the overview panel, and `window.qa.reset()`.
- `qap:pref:*` holds preferences such as the theme. Survives a reset so theme assertions stay stable.
- Light theme is the default regardless of operating system settings, for screenshot determinism.

## How it is published

GitHub Pages, deployed from GitHub Actions using the built `dist/` artifact. The site is not served from the repository root, because the root holds source, not build output.

- `base` is `/qa-playground/` and all asset URLs are relative to it.
- `public/404.html` forwards deep links back to the app, which restores the path. This is required because Pages has no rewrite rules and the app uses client-side routing.
- The Pages source setting must be **GitHub Actions**, not a branch.

## Project structure

```
src/app/          shell, routing, theme, reset provider
src/core/         storage and the window.qa bridge
src/content/      module catalogue
src/modules/      one folder per module
src/pages/        overview, about, not found
src/styles/       tokens, base, layout, ui, module styles
public/           favicon, 404 fallback, .nojekyll
tests/e2e/        reference Playwright suite
scripts/          screenshot helper
docs/             automation guide, contributing guide
```

## Documentation

- [Automation guide](docs/AUTOMATION-GUIDE.md) covers selectors, state, and framework setup.
- [Contributing](docs/CONTRIBUTING.md) covers adding a module without breaking the contract.

## Licence

GNU General Public License v3.0. See [LICENSE](LICENSE).
