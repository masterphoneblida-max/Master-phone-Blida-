// Renders a heavy 3D film in short parts, four browsers at a time, then joins
// them with the sound track. Finished parts are kept, so a stopped render goes
// on where it was, and a correction only redoes the parts it touches:
//   node scripts/render-long.mjs ID OUT.mp4 AUDIO.wav [--redo=from-to,from-to]
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderMedia,
  selectComposition,
} from "@remotion/renderer";

const [id, out, audio, ...rest] = process.argv.slice(2);
if (!audio)
  throw new Error(
    "usage: node scripts/render-long.mjs ID OUT.mp4 AUDIO.wav [--redo=a-b]",
  );
const redo = (rest.find((a) => a.startsWith("--redo="))?.slice(7) ?? "")
  .split(",")
  .filter(Boolean)
  .map((r) => r.split("-").map(Number));
const SIZE = 48;
const dir = `out/parts-${id}`;
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({
  entryPoint: "src/index.ts",
  publicDir: "public",
});
const cloud = "/opt/pw-browsers/chromium_headless_shell";
const browserExecutable = existsSync(cloud) ? cloud : null;
const chromiumOptions = { gl: "swangle" };
const common = {
  serveUrl,
  browserExecutable,
  chromiumOptions,
  timeoutInMilliseconds: 150000,
  logLevel: "error",
};
const composition = await selectComposition({ ...common, id });
const parts = Array.from(
  { length: Math.ceil(composition.durationInFrames / SIZE) },
  (_, i) => ({
    file: `${dir}/${String(i).padStart(3, "0")}.mp4`,
    from: i * SIZE,
    to: Math.min(composition.durationInFrames, (i + 1) * SIZE) - 1,
  }),
);
const queue = parts.filter(
  (p) => !existsSync(p.file) || redo.some(([a, b]) => a <= p.to && b >= p.from),
);
const total = queue.length;
let done = 0;
const began = Date.now();
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      const browser = await openBrowser("chrome", {
        browserExecutable,
        chromiumOptions,
        logLevel: "error",
      });
      const temp = p.file.replace(".mp4", ".tmp.mp4");
      await renderMedia({
        ...common,
        composition,
        puppeteerInstance: browser,
        frameRange: [p.from, p.to],
        outputLocation: temp,
        codec: "h264",
        crf: 18,
        imageFormat: "jpeg",
        jpegQuality: 95,
        pixelFormat: "yuv420p",
        colorSpace: "bt709",
        muted: true,
        concurrency: 1,
      });
      renameSync(temp, p.file);
      await browser.close({ silent: true });
      done++;
      console.log(
        `part ${done}/${total} ${p.from}-${p.to} ${Math.round((Date.now() - began) / 1000)}s`,
      );
    }
  }),
);
writeFileSync(
  `${dir}/list.txt`,
  parts.map((p) => `file '${p.file.split("/").pop()}'`).join("\n"),
);
const r = spawnSync(
  "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-f",
    "concat",
    "-i",
    `${dir}/list.txt`,
    "-i",
    audio,
    "-map",
    "0:v",
    "-map",
    "1:a",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "256k",
    "-ar",
    "48000",
    "-movflags",
    "+faststart",
    "-shortest",
    out,
  ],
  { stdio: "inherit" },
);
if (r.status) process.exit(r.status);
console.log("done", out);
