// MASTER HOOK ENGINE check: node scripts/hook-check.mjs COMPOSITION
// Renders the first 90 frames one by one into out/hook-COMPOSITION/, builds a
// contact sheet, and fails on a dark, flat or frozen opening. The written rules
// (word count, ten candidates, contrast, no repeat) are checked when the
// project loads, so a film that breaks them does not render at all.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

const [, , id, film] = process.argv;
if (!id)
  throw new Error(
    "usage: node scripts/hook-check.mjs COMPOSITION [FINISHED.mp4]",
  );
const dir = `out/hook-${id}`;
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0)
    throw new Error(`${cmd}: ${(r.stderr + r.stdout).slice(-1500)}`);
  return r.stderr + r.stdout;
};
if (film)
  run("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    film,
    "-frames:v",
    "90",
    "-an",
    "-c:v",
    "libx264",
    "-crf",
    "13",
    `${dir}/hook.mp4`,
  ]);
else
  run("npx", [
    "remotion",
    "render",
    id,
    `${dir}/hook.mp4`,
    "--frames=0-89",
    "--gl=swangle",
    "--concurrency=4",
    "--crf=13",
    "--muted",
    "--log=error",
    // heavy 3D openings need a long first frame
    "--timeout=150000",
  ]);
run("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  `${dir}/hook.mp4`,
  "-vf",
  "scale=150:-2,tile=15x6:padding=4:color=gray",
  "-frames:v",
  "1",
  "-update",
  "1",
  `${dir}/sheet.png`,
]);

const stats = run("ffmpeg", [
  "-v",
  "info",
  "-i",
  `${dir}/hook.mp4`,
  "-vf",
  "scale=270:-2,signalstats,metadata=print:file=-",
  "-f",
  "null",
  "-",
]);
const values = (key) =>
  [...stats.matchAll(new RegExp(`signalstats\\.${key}=([\\d.]+)`, "g"))].map(
    (m) => Number(m[1]),
  );
const [avg, low, high, move] = ["YAVG", "YLOW", "YHIGH", "YDIF"].map(values);
const checks = [
  ["90 frames", avg.length === 90],
  ["frame 0 is not dark", avg[0] > 45],
  ["frame 0 has strong contrast", high[0] - low[0] > 90],
  ["no black frame", Math.min(...avg) > 20],
  [
    "no freeze longer than 6 frames",
    !move
      .slice(1)
      .some(
        (_, i, a) =>
          i + 6 <= a.length && a.slice(i, i + 6).every((d) => d < 0.15),
      ),
  ],
  ["something happens in 0.5-1.5 s", Math.max(...move.slice(15, 45)) > 4],
];
for (const [name, ok] of checks) console.log(ok ? "ok  " : "FAIL", name);
console.log(`look at every frame: ${dir}/sheet.png`);
if (checks.some(([, ok]) => !ok)) process.exit(1);
