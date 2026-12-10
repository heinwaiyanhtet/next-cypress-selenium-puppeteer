import puppeteer from "puppeteer";
import {
  browserArgs,
  browserPath,
  headless,
  selector,
  viewport,
} from "./config.mjs";
import { runScenario } from "./scenario.mjs";
import { closePuppeteer } from "./close-puppeteer.mjs";

await runScenario("puppeteer", async () => {
  const browser = await puppeteer.launch({
    executablePath: browserPath(),
    headless,
    args: browserArgs(),
    defaultViewport: viewport,
  });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(15000);
    const element = (id) =>
      page.waitForSelector(selector(id), { visible: true });
    return {
      visit: (url) =>
        page.goto(url, { waitUntil: "networkidle0", timeout: 60000 }),
      wait: (id) => element(id),
      click: async (id) => {
        const node = await element(id);
        await node.click();
      },
      fill: (id, value) => page.locator(selector(id)).fill(value),
      text: (id) => page.$eval(selector(id), (node) => node.textContent.trim()),
      disabled: (id) => page.$eval(selector(id), (node) => node.disabled),
      productCount: () =>
        page.$$eval('[data-testid^="product-card-"]', (nodes) => nodes.length),
      waitText: (id, value) =>
        page.waitForFunction(
          (css, text) =>
            document.querySelector(css)?.textContent.trim() === text,
          {},
          selector(id),
          value,
        ),
      screenshot: (file) => page.screenshot({ path: file }),
      version: () => browser.version(),
      close: () => closePuppeteer(page, browser),
    };
  } catch (error) {
    await browser.close();
    throw error;
  }
});
