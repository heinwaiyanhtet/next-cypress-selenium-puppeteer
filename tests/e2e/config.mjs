import { existsSync } from "node:fs";
import puppeteer from "puppeteer";

export const baseUrl = process.env.BASE_URL || "http://127.0.0.1:3101";
export const headless = process.env.HEADLESS !== "false";
export const viewport = { width: 1440, height: 1000 };
export const selector = (id) => `[data-testid="${id}"]`;

export function browserPath() {
  const explicit =
    process.env.CHROME_BIN || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (explicit) {
    if (!existsSync(explicit))
      throw new Error(`Browser does not exist: ${explicit}`);
    return explicit;
  }
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    process.env.PROGRAMFILES &&
      `${process.env.PROGRAMFILES}/Google/Chrome/Application/chrome.exe`,
  ];
  const executable = candidates.find((path) => path && existsSync(path));
  if (executable) return executable;
  try {
    const bundled = puppeteer.executablePath();
    if (existsSync(bundled)) return bundled;
  } catch {
    /* Supply an actionable error below when no browser is installed. */
  }
  throw new Error(
    "Install Chrome, run npx puppeteer browsers install chrome, or set CHROME_BIN.",
  );
}

export function browserArgs() {
  const args = [
    "--no-first-run",
    "--no-default-browser-check",
    "--force-device-scale-factor=1",
  ];
  // The disposable Docker test container runs as root; native runs keep Chrome's sandbox.
  if (process.platform === "linux" && process.getuid?.() === 0)
    args.push("--no-sandbox");
  if (process.platform === "linux" && !headless)
    args.push("--ozone-platform=x11");
  return args;
}
