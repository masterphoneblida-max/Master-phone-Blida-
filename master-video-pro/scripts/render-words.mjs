// usage: node scripts/render-words.mjs WORDS.json OUT_DIR [cairo|rubik]  (needs Playwright)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [, , list, out, face = "cairo"] = process.argv;
const words = JSON.parse(readFileSync(list, "utf8"));
mkdirSync(out, { recursive: true });
const font = (f) =>
  `url(data:font/woff2;base64,${readFileSync(path.join("public/fonts", f)).toString("base64")})`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 4200, height: 900 } });
await page.setContent(`<style>
@font-face{font-family:C;src:${font(`${face}-arabic-900-normal.woff2`)};unicode-range:U+0600-06FF}
@font-face{font-family:C;src:${font(`${face}-latin-900-normal.woff2`)};unicode-range:U+0000-00FF}
body{margin:0;background:#000;color:#fff;font:900 400px/900px C;text-align:center;white-space:nowrap}</style><div></div>`);
for (const [key, text] of Object.entries(words)) {
  await page.evaluate((t) => {
    const d = document.querySelector("div");
    d.dir = "auto";
    d.textContent = t;
    return document.fonts.ready;
  }, text);
  await page.evaluate(() => document.fonts.load("900 400px C", "شA"));
  await page.screenshot({ path: path.join(out, `${key}.png`) });
}
await browser.close();
