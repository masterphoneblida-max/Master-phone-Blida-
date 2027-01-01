import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const f = readFileSync("public/fonts/InterDisplay-SemiBold.otf").toString(
  "base64",
);
const css = `<style>@font-face{font-family:I;src:url(data:font/otf;base64,${f})}body{margin:0}text{font-family:I;fill:#6f6a58}</style>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 800, height: 1600 } });
const shot = async (h, svg, out) => {
  await p.setViewportSize({ width: 800, height: h });
  await p.setContent(css + `<svg width=800 height=${h}>${svg}</svg>`);
  await p.evaluate(() => document.fonts.load("60px I"));
  await p.screenshot({ path: out });
};
const g = `<defs><linearGradient id=a x2=1 y2=1><stop stop-color="#fbfbfa"/><stop offset=1 stop-color="#f1f1f1"/></linearGradient></defs><rect width=800 height=1600 fill="url(#a)"/>`;
await shot(
  1600,
  g +
    `<g fill=none stroke="#e3e5e9" stroke-width=124><rect x=82 y=640 width=636 height=360 rx=180 /><rect x=82 y=1150 width=636 height=360 rx=180 /><path d="M700 60 C 420 60 96 190 96 350 a 160 150 0 0 0 320 0 a 160 150 0 0 0 -300 -60" /></g><rect x=640 y=50 width=116 height=66 rx=30 fill="#cfcabb"/><text x=698 y=97 font-size=40 text-anchor=middle style="fill:#fff">5G</text><text x=400 y=842 font-size=64 letter-spacing=7 text-anchor=middle>HONOR 600</text><rect x=330 y=1480 width=140 height=72 rx=20 fill="#f6f6f5" stroke="#8d8776" stroke-width=4 /><text x=400 y=1533 font-size=48 text-anchor=middle>Lite</text>`,
  "public/reseau/lid.png",
);
await shot(
  470,
  `<rect width=800 height=470 fill="#ececec"/><text x=400 y=262 font-size=84 letter-spacing=12 text-anchor=middle style="fill:#55513f">HONOR</text>`,
  "public/reseau/front.png",
);
await b.close();
