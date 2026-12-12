# QA Playground

A static site for practising test automation. Selectors are stable, delays are declared, data is seeded, and one call resets everything.

Live: <https://bitwisebro.github.io/qa-playground/>

## Status

All fifteen modules are shipped: Forms, Auth, Tables, Locators, Async, Elements, Frames, CRUD, Drag and Drop, Files, API, Accessibility, Responsive, Network and Bug Zone. The overview page links every one, and the reference Playwright suite covers each module in Chromium, Firefox and WebKit.

## Modules

| Module | Route | What it practises |
| --- | --- | --- |
| Forms Lab | `modules/forms` | Validation, conditional fields, submission history |
| Auth and Session | `modules/auth` | Sign in, lockout, guarded route, persistence |
| Tables Lab | `modules/tables` | Sorting, filtering, pagination, bulk actions, inline edit |
| Locator Hell | `modules/locators` | Scoping, duplicate text, dynamic ids |
| Async and Waits | `modules/async` | Delays, skeletons, polling, toasts, debounce, double submit |
| Web Elements | `modules/elements` | Busy states, tooltips, tabs, modal focus, progress, native dialogs |
| Frames and Shadow | `modules/frames` | iframes, nested frames, shadow roots, slots |
| CRUD App | `modules/crud` | Create, edit, complete, delete, undo |
| Drag and Drop | `modules/drag-drop` | Zones, reordering, canvas coordinates |
| Files and Data | `modules/files` | Upload validation, downloads, clipboard |
| API Lab | `modules/api` | Fixtures, status and body assertions, interception, mock writes |
| Accessibility | `modules/a11y` | Keyboard listbox, focus order, labelled axe defects |
| Responsive | `modules/responsive` | Breakpoints, off-canvas, overflow, viewport-only content |
| Network and Errors | `modules/network` | Loading, success, error, offline, timeout, retry |
| Bug Zone | `modules/bug-zone` | Twelve catalogued known defects, expected failures |

Every module publishes its own assertion contract. Deliberate bugs exist only in the Bug Zone.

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
| `npm run mock:api` | Writable JSON API on `http://127.0.0.1:4010` |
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
public/           favicon, 404 fallback, JSON fixtures, Postman collection
tests/e2e/        reference Playwright suite
scripts/          screenshot helper, local mock API
docs/             automation guide, contributing guide
```

## API fixtures

The deployed site is static, so the API Lab ships read-only fixtures under `/api/`:

- `GET /qa-playground/api/users.json` returns five users and a count.
- `GET /qa-playground/api/products.json` returns four products and a count.
- `public/api/qa-playground.postman_collection.json` imports into Postman with tests.

For write practice, `npm run mock:api` starts a dependency-free server on `127.0.0.1:4010` with `GET /users`, `POST /users` and `GET /health`. `POST` returns `201` on success, `409` for a duplicate email and `422` for missing or invalid fields.

## Documentation

- [Automation guide](docs/AUTOMATION-GUIDE.md) covers selectors, state, and framework setup.
- [Contributing](docs/CONTRIBUTING.md) covers adding a module without breaking the contract.

## Licence

GNU General Public License v3.0. See [LICENSE](LICENSE).
