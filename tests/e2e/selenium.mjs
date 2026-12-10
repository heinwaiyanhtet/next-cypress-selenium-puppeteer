import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import {
  browserArgs,
  browserPath,
  headless,
  selector,
  viewport,
} from "./config.mjs";
import { runScenario } from "./scenario.mjs";

await runScenario("selenium", async () => {
  const options = new chrome.Options()
    .setChromeBinaryPath(browserPath())
    .addArguments(
      ...browserArgs(),
      `--window-size=${viewport.width},${viewport.height}`,
    );
  if (headless) options.addArguments("--headless=new");
  const builder = new Builder().forBrowser("chrome").setChromeOptions(options);
  if (process.env.CHROMEDRIVER_PATH)
    builder.setChromeService(
      new chrome.ServiceBuilder(process.env.CHROMEDRIVER_PATH),
    );
  const driver = await builder.build();
  try {
    await driver.manage().setTimeouts({ pageLoad: 60000, script: 15000 });
    // Match Puppeteer's content viewport instead of comparing outer window dimensions.
    await driver.sendDevToolsCommand("Emulation.setDeviceMetricsOverride", {
      ...viewport,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const element = async (id) => {
      const node = await driver.wait(
        until.elementLocated(By.css(selector(id))),
        15000,
      );
      await driver.wait(until.elementIsVisible(node), 15000);
      return node;
    };
    return {
      visit: (url) => driver.get(url),
      wait: (id) => element(id),
      click: async (id) => {
        const node = await element(id);
        await driver.wait(until.elementIsEnabled(node), 15000);
        // Finish scrolling before WebDriver computes the click point; the shop has smooth scrolling.
        await driver.executeScript(
          'arguments[0].scrollIntoView({block:"center",behavior:"instant"})',
          node,
        );
        await node.click();
      },
      fill: async (id, value) => {
        const node = await element(id);
        await node.clear();
        await node.sendKeys(value);
      },
      text: async (id) => (await element(id)).getText(),
      disabled: async (id) => !(await (await element(id)).isEnabled()),
      productCount: async () =>
        (await driver.findElements(By.css('[data-testid^="product-card-"]')))
          .length,
      waitText: (id, value) =>
        driver.wait(
          async () => (await (await element(id)).getText()).trim() === value,
          15000,
        ),
      screenshot: async (file) => {
        const { writeFile } = await import("node:fs/promises");
        await writeFile(file, await driver.takeScreenshot(), "base64");
      },
      version: async () =>
        (await driver.getCapabilities()).get("browserVersion"),
      close: () => driver.quit(),
    };
  } catch (error) {
    await driver.quit();
    throw error;
  }
});
