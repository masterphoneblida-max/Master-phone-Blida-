// Prints the wordmark on the phone backs. usage: node scripts/monolith-print.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const b64 = (p) => readFileSync(p).toString("base64");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 760, height: 1632 } });
for (const [n, ink] of [
  ["cyan", "#5f7f8a"],
  ["grey", "#b9bcc8"],
  ["white", "#9a9ca3"],
]) {
  await page.setContent(`<style>@font-face{font-family:I;src:url(data:font/otf;base64,${b64("public/fonts/InterDisplay-SemiBold.otf")})}body{margin:0}</style>
<svg width=760 height=1632><image href="data:image/png;base64,${b64(`public/monolith/_${n}.png`)}" width=760 height=1632 />
<g fill="${ink}" font-family=I><text transform="translate(157 1508) rotate(-90)" font-size=49 textLength=236>HONOR</text>
<text transform="translate(138 1216) rotate(-90)" font-size=16 textLength=172>AI MATRIX CAMERA</text></g></svg>`);
  await page.evaluate(() => document.fonts.load("40px I"));
  await page.screenshot({ path: `public/monolith/${n}.png` });
}
await browser.close();
