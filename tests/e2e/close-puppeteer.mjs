export async function closePuppeteer(page, browser) {
  try {
    await page.close();
  } finally {
    await browser.close();
  }
}
