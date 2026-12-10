import assert from "node:assert/strict";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { baseUrl, headless, viewport } from "./config.mjs";

// Both adapters execute these actual user actions and independent assertions.
export async function runScenario(tool, createBrowser) {
  const directory = path.resolve("artifacts", tool);
  await mkdir(directory, { recursive: true });
  // Only these generated outputs belong to this runner; preserve all other files.
  for (const name of [
    "confirmation.png",
    "shop.png",
    "failure.png",
    "result.json",
  ]) {
    await rm(path.join(directory, name), { force: true });
  }
  const report = {
    tool,
    baseUrl,
    headless,
    viewport,
    startedAt: new Date().toISOString(),
    status: "running",
    steps: [],
  };
  const started = performance.now();
  let browser;
  async function step(name, action) {
    const item = { name, status: "running", elapsedMs: 0 };
    report.steps.push(item);
    const start = performance.now();
    try {
      await action();
      item.status = "passed";
      console.log(`  PASS ${name}`);
    } catch (error) {
      item.status = "failed";
      throw error;
    } finally {
      item.elapsedMs = Math.round(performance.now() - start);
    }
  }
  try {
    browser = await createBrowser();
    report.browserVersion = await browser.version();
    await step("Open shop; empty cart cannot check out", async () => {
      await browser.visit(baseUrl);
      await browser.wait("product-card-studio-headphones");
      assert.equal(await browser.disabled("checkout-button"), true);
      assert.equal(await browser.text("cart-count"), "0");
    });
    await step("Reject invalid credentials", async () => {
      await browser.click("sign-in-button");
      await browser.fill("login-email", "demo@browserlab.dev");
      await browser.fill("login-password", "wrong-password");
      await browser.click("login-submit");
      await browser.wait("login-error");
      assert.match(await browser.text("login-error"), /incorrect/i);
    });
    await step("Log in with the dummy account", async () => {
      await browser.fill("login-password", "test1234");
      await browser.click("login-submit");
      await browser.wait("signed-in-user");
      assert.match(await browser.text("signed-in-user"), /Alex/);
    });
    await step("Search handles no matches, then finds headphones", async () => {
      await browser.fill("product-search", "no such product");
      await browser.wait("empty-search");
      await browser.fill("product-search", "headphones");
      await browser.wait("product-card-studio-headphones");
      assert.equal(await browser.productCount(), 1);
    });
    await step("Add headphones and increase quantity to two", async () => {
      await browser.click("add-studio-headphones");
      await browser.wait("increase-studio-headphones");
      assert.equal(await browser.text("cart-subtotal"), "$129.00");
      await browser.click("increase-studio-headphones");
      await browser.waitText("cart-count", "2");
      assert.equal(await browser.text("cart-subtotal"), "$258.00");
    });
    await step("Complete the simulated checkout", async () => {
      await browser.click("checkout-button");
      await browser.fill("shipping-name", "Alex Morgan");
      await browser.fill("shipping-address", "42 Demo Street, Test City");
      await browser.click("place-order-button");
      await browser.wait("order-confirmation");
      assert.match(
        await browser.text("order-confirmation"),
        /order confirmed/i,
      );
      assert.match(
        await browser.text("order-item-studio-headphones"),
        /Studio headphones/,
      );
      assert.match(
        await browser.text("order-item-studio-headphones"),
        /Quantity 2/,
      );
      assert.equal(await browser.text("order-total"), "$258.00");
      await browser.screenshot(path.join(directory, "confirmation.png"));
    });
    await step("Continue shopping with an empty cart", async () => {
      await browser.click("continue-shopping");
      await browser.wait("product-card-studio-headphones");
      assert.equal(await browser.text("cart-count"), "0");
      assert.equal(await browser.disabled("checkout-button"), true);
      await browser.screenshot(path.join(directory, "shop.png"));
    });
    report.status = "passed";
  } catch (error) {
    report.status = "failed";
    report.error = error.stack || String(error);
    if (browser) {
      try {
        await browser.screenshot(path.join(directory, "failure.png"));
      } catch {
        /* Browser may have failed to start. */
      }
    }
    process.exitCode = 1;
    console.error(`${tool}: ${error.message}`);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (error) {
        report.status = "failed";
        report.cleanupError = String(error);
        process.exitCode = 1;
      }
    }
    report.elapsedMs = Math.round(performance.now() - started);
    report.finishedAt = new Date().toISOString();
    await writeFile(
      path.join(directory, "result.json"),
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(
      `${tool}: ${report.status} (${report.elapsedMs} ms). Artifacts: ${directory}`,
    );
  }
}
