# Browser Automation Lab Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Deliver the approved demo shop with runnable Puppeteer, Selenium, and Cypress checkout tests.

**Architecture:** A Next.js client page uses a small typed catalog/cart module. Browser-specific adapters run one shared user scenario and produce independent results. npm scripts own temporary test servers; Docker supplies Chromium and Xvfb for Linux GUI tests.

**Tech Stack:** Existing Next.js 14 / React 18 / TypeScript, Puppeteer, Selenium WebDriver, Cypress, Node test runner through tsx.

**Spec:** `docs/superpowers/specs/2026-12-05-browser-automation-lab-design.md`

## Global Constraints

- Initial implementation was local-only in the requested checkout. The user authorized committing and pushing the feature branch on 2026-12-10; checkout payments remain simulated.
- Dummy account `demo@browserlab.dev` / `test1234`.
- Studio headphones cost 12900 cents; two cost 25800 cents.
- Preview port 3100; test server port 3101; do not disturb port 3000.
- Both automation runners use the same selectors, scenario, and viewport.

## Review Focus

- Invalid credentials must not authenticate.
- Empty or unmatched searches must show a useful state.
- Quantity changes/removal must update the actual checkout total.
- Checkout must not accept an empty cart or unsigned user.
- Failures must exit nonzero, clean up browsers, and retain useful artifacts.

### Task 1: Catalog and cart behavior

**Files:** `src/lib/shop.ts`, `tests/unit/shop.test.ts`

**Interfaces:** Product catalog, filtered products, immutable cart updates, and totals in cents.

- [x] Write and run failing behavior tests for search, merged quantities, removal, invalid input, and totals.
- [x] Implement the smallest typed catalog/cart API that passes those tests.

### Task 2: Demo shop and browser scenario

**Files:** `src/app/page.tsx`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/product-art.tsx`, `tests/e2e/*`

**Interfaces:** Shared named test IDs for login, search, product/cart controls, checkout, and confirmation.

- [x] Write browser runners and run the shared scenario against the starter page to establish the missing-feature failure.
- [x] Build the accessible shop and simulated checkout.
- [x] Run both browsers and check desktop/mobile rendering and negative cases.

### Task 3: Repeatable local and Xvfb testing

**Files:** `package.json`, `package-lock.json`, `cypress.config.ts`, `cypress/e2e/*`, `Dockerfile`, `.dockerignore`, `.gitignore`, `README.md`

- [x] Provide documented npm commands, screenshot/result artifacts, and Docker/Xvfb configuration.
- [x] Replace tutorial Cypress examples with actual shop behaviors.
- [x] Run unit tests, both browser runners, Cypress, TypeScript, and the production build; inspect diffs and report any verification limits.

## Execution notes

- Initial implementation used the freshly cloned folder on a feature branch, as requested, without an additional worktree or commits.
- Use the installed Chrome on this Mac; Docker installs its own architecture-compatible Chromium and ChromeDriver.
- Pin Selenium 4.35.0 because the latest 4.54.0 requires a newer Node patch than the installed 22.23.2.
- Initial npm install failed with ECONNRESET; retry with fewer registry connections and retained npm cache.

## Verified results

- `npm test`: five catalog/cart tests, one real Chrome cleanup regression, and both seven-step browser scenarios passed.
- `npm run test:cypress`: five tests passed with the bundled Electron browser, including the last-item checkout-state regression.
- `npm run typecheck`, `npm run build`, and `git diff --check`: passed.
- Docker image built; its default `npm run test:xvfb` completed both GUI Chromium scenarios with `HEADLESS=false` and exit code 0.
- 390px mobile login/search/checkout passed; shop and confirmation screenshots inspected without horizontal overflow.
- Missing-page run exited 1 and replaced stale success output with a failure screenshot; successful retry cleared the stale failure screenshot.
- Preview at `http://127.0.0.1:3100` still serves the functional shop after managed tests and the production build, using its separate build directory.
- Independent review findings fixed: build-directory isolation, guaranteed browser cleanup, separate Docker artifacts, current-run artifact cleanup, and reset checkout state on empty cart.
- Source changes were initially left local and uncommitted on `feat/browser-automation-lab`; the user authorized focused commits and a push on 2026-12-10.
