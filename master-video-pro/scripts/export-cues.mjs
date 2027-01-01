// Writes a composition's sound moments (a CueSheet from src/lib/cues.ts) to JSON
// for scripts/sound-design.py.
//
//   node scripts/export-cues.mjs src/sounddesign/cues.ts DEMO_CUES out/sound-design-demo.cues.json
//
// Node 22.18+ reads the .ts module directly (type stripping): keep cue modules
// free of React and Remotion imports.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Node warns that a .ts file has no module type; the file is read as intended.
process.removeAllListeners("warning");

const [file, name, out] = process.argv.slice(2);
if (!file || !name || !out) {
  console.error("usage: node scripts/export-cues.mjs MODULE.ts EXPORT_NAME OUT.json");
  process.exit(2);
}
const mod = await import(pathToFileURL(resolve(file)).href);
const sheet = mod[name];
if (!sheet?.cues || !sheet.fps) {
  console.error(`${file} has no CueSheet export named ${name}`);
  process.exit(1);
}
const sounds = new Set(["price", "info", "move", "transition", "camera", "spec", "pop", "notify", "glitch"]);
for (const c of sheet.cues) {
  if (!Number.isInteger(c.frame) || c.frame < 0 || c.frame >= sheet.durationInFrames)
    throw new Error(`cue ${c.type} at frame ${c.frame} is outside ${sheet.composition}`);
  if (!sounds.has(c.type)) throw new Error(`unknown sound moment "${c.type}" at frame ${c.frame}`);
}
sheet.cues = [...sheet.cues].sort((a, b) => a.frame - b.frame);
mkdirSync(dirname(resolve(out)), { recursive: true });
writeFileSync(out, JSON.stringify(sheet, null, 2) + "\n");
console.log(`${sheet.cues.length} cues of ${sheet.composition} (${sheet.fps} fps) -> ${out}`);
