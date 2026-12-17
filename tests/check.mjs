import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(process.argv[2] || "http://localhost:3000/katrins-kueche/");
  await p
    .getByRole("button", { name: "Anmelden", exact: true })
    .waitFor({ timeout: 10000 });
  assert.equal(await p.locator(".tile,nav").count(), 0);
  assert(
    await p
      .locator("img")
      .first()
      .evaluate((i) => i.naturalWidth > 0),
  );
  assert(await p.evaluate(() => document.documentElement.scrollWidth === 390));
  console.log("Login only, logo and layout verified.");
} finally {
  await browser.close();
}
