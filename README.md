# Browser Automation Lab

A small Next.js demo shop called **Fieldwork**, with the same real checkout scenario in **Puppeteer**, **Selenium**, and **Cypress**. No real authentication, payments, or shipping. State is in memory; refreshing starts a new session.

## Install and open the shop

Requires Node.js 22.12+ and npm. The runners support a locally installed Chrome/Chromium or Puppeteer's downloaded Chrome.

```bash
npm ci
npm run dev
```

Open **http://localhost:3100**. Sign in using **demo@browserlab.dev** / **test1234**.

Puppeteer normally downloads a compatible Chrome during npm installation. If you already have Chrome and want to skip that download:

```bash
PUPPETEER_SKIP_DOWNLOAD=true npm ci
```

The runners look for `CHROME_BIN`, the standard installed Google Chrome/Chromium paths, then Puppeteer's downloaded browser. If an npm install policy skipped the browser download, install it explicitly with `npx puppeteer browsers install chrome`.

## Test both tools

```bash
npm test
```

Runs five cart/search unit tests and a real-browser cleanup regression test, starts a temporary app server on port **3101**, and runs both browser scenarios sequentially. It stops its server when finished. Leave port 3101 free; port 3100 is for your manual preview. Preview, managed tests, and production use separate `.next-dev`, `.next-test`, and `.next` build folders, so the preview can stay open during tests/builds. Both runners create fresh browser sessions and use the same browser binary, selectors, 1440×1000 content viewport, and assertions.

Run managed test commands and production builds sequentially: TypeScript includes generated route types from each build folder, which can disappear while another command regenerates them.

Each scenario:

1. Opens the shop and verifies an empty cart cannot check out.
2. Rejects an incorrect password, then signs in with the dummy account.
3. Checks an unmatched search, then searches for headphones.
4. Adds Studio headphones and increases the quantity to two.
5. Enters a demo delivery name/address and completes checkout.
6. Verifies the product, quantity **2**, and total **$258.00**; saves a screenshot.
7. Continues shopping and checks the cart was emptied.

To watch the browsers on your desktop instead of running headless:

```bash
HEADLESS=false npm test
```

Run either script against your already running preview:

```bash
BASE_URL=http://127.0.0.1:3100 npm run test:puppeteer
BASE_URL=http://127.0.0.1:3100 npm run test:selenium
```

Selenium uses ChromeDriver. Selenium Manager can download a matching driver automatically; set `CHROMEDRIVER_PATH` to use an existing driver. The supplied Docker image installs matching Chromium/ChromeDriver packages. Selenium is pinned to 4.35.0 to support the Node version on the original test machine; both scripts use JavaScript so there is no separate Python environment.

### Artifacts

- `artifacts/puppeteer/confirmation.png`, `shop.png`, `result.json`
- `artifacts/selenium/confirmation.png`, `shop.png`, `result.json`
- `artifacts/comparison.json` combines both current reports.
- Failed scenarios exit nonzero and try to save `failure.png` with the error/failed step in `result.json`.

Results contain actual browser versions, headless/GUI mode, timestamps, and step timings. These timings describe a local run, not a rigorous performance benchmark. Reruns clear and replace each tool's known generated artifacts; the JSON status identifies the current outcome.

## Run GUI browsers on Xvfb inside Docker

```bash
docker build -t browser-automation-lab .
mkdir -p artifacts/xvfb
docker run --rm --shm-size=1g \
  -v "$PWD/artifacts/xvfb:/app/artifacts" \
  browser-automation-lab
```

The image starts Next.js and runs **both GUI browsers** with `HEADLESS=false` on Xvfb's virtual display. Screenshots and reports remain in your local `artifacts/xvfb` folder, separate from native test outputs, after the container exits. Xvfb supplies the display; Puppeteer/Selenium issue the actions. The disposable container runs as root, so its test browser uses `--no-sandbox`; native non-root runs retain the browser sandbox.

Cypress remains available locally and uses its bundled Electron browser for repeatable runs independent of your installed Chrome version. Its desktop binary download is skipped in this Docker image, which is intended for the two requested Puppeteer/Selenium runners and also supports ARM Linux through Debian's Chromium packages.

## Other checks

```bash
npm run test:unit
npm run test:cypress
npm run typecheck
npm run build
```

`npm run test:cypress` owns a temporary server on port 3101. To open the interactive Cypress runner against the manual preview, run `npm run cypress:open -- --config baseUrl=http://localhost:3100`.

## Source map

- `src/app/page.tsx`: shop, dummy login, cart, and simulated checkout.
- `src/lib/shop.ts`: product catalog and cart/search behavior in integer cents.
- `tests/e2e/scenario.mjs`: shared scenario and reporting.
- `tests/e2e/puppeteer.mjs`, `selenium.mjs`: browser-specific action adapters.
- `cypress/e2e`: the same shop covered with Cypress.

These libraries control web browsers. A future computer-use agent can practice the same task on this shop by observing screenshots and choosing its own next actions.
