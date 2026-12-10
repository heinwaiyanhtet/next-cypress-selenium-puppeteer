import assert from "node:assert/strict";
import test from "node:test";
import puppeteer from "puppeteer";
import { browserArgs, browserPath, headless } from "./config.mjs";
import { closePuppeteer } from "./close-puppeteer.mjs";

test(
  "closes Chrome even when the page target has already disappeared",
  { timeout: 30000 },
  async () => {
    const browser = await puppeteer.launch({
      executablePath: browserPath(),
      headless,
      args: browserArgs(),
    });
    try {
      const page = await browser.newPage();
      await page.close();
      // Some Chrome versions reject the missing target; others close it idempotently.
      // The contract here is resource cleanup regardless of that protocol detail.
      await closePuppeteer(page, browser).catch(() => {});
      assert.equal(
        browser.connected,
        false,
        "Chrome must disconnect even if closing its page rejects",
      );
    } finally {
      await browser.close();
    }
  },
);
