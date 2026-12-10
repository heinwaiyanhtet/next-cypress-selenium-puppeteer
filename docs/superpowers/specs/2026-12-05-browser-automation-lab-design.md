# Browser Automation Lab

Build the six-step demo-shop workflow approved in chat: open the shop, sign in with a dummy account, search for headphones, add an item, complete a simulated checkout, and assert confirmation with a screenshot.

## Approach

Extend the existing Next.js App Router project in its requested local checkout. Use React state and a fixed catalog; no database, real authentication, payment integration, or external product service. JavaScript runners for Puppeteer and Selenium share the same scenario and assertions. Retain Cypress and replace its tutorial examples with tests of this app. A separate Python environment would add setup without changing the browser concepts being taught; use the existing Node stack instead. Initial implementation stayed local and uncommitted on `feat/browser-automation-lab`; the user authorized creating commits and pushing this branch on 2026-12-10.

## Behavior

- Show a responsive six-product shop with search, category filters, a cart, quantity controls, and a login dialog.
- Dummy credentials: `demo@browserlab.dev` / `test1234`. Invalid credentials show an error. Signing in is required before checkout.
- Store money as integer cents. Studio headphones cost $129.00; the shared scenario buys two for $258.00 with free shipping.
- Checkout asks for a name and delivery address, then produces a clearly simulated order and clears the cart. Refresh starts a new demo session.
- Use accessible labels, keyboard-friendly controls, stable `data-testid` attributes, and locally rendered product illustrations.
- Successful runners check the product, quantity, and total on the confirmation, then save screenshots, step timings, and a JSON result. Failed runs exit nonzero and attempt a diagnostic screenshot.
- The runners create fresh browser sessions. `HEADLESS=false` shows a GUI locally; the Docker recipe runs those GUI browsers on Xvfb. Both use the same Chromium binary and viewport when compared.

## Validation

Test search/filter behavior, cart arithmetic and quantities, empty-cart handling, invalid login, and checkout confirmation. Run both browser implementations against the actual app, the Cypress suite, TypeScript, and a production build. Inspect desktop/mobile screenshots. Preserve the service already on port 3000; preview uses 3100 and managed test servers use 3101.
