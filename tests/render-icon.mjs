import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage();
  for (const size of [180, 192, 512]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(
      "<style>body{margin:0}</style>" + readFileSync("public/icon.svg", "utf8"),
    );
    await p.screenshot({
      path: "public/icon-" + size + ".png",
      omitBackground: true,
    });
  }
} finally {
  await b.close();
}
