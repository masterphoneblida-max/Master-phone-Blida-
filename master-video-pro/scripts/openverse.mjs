#!/usr/bin/env node
// Openverse (https://api.openverse.org/v1/) as a source of sound effects and
// images for MASTER VIDEO PRO.
//
//   node scripts/openverse.mjs test                       check that the API answers
//   node scripts/openverse.mjs sfx [name ...] [--missing] [--dry-run]  fetch the sound effects
//   node scripts/openverse.mjs images "query" [--count 4] [--dry-run]
//
// Only items whose licence allows commercial use AND changes (CC0, Public
// Domain Mark, CC BY, CC BY-SA) are kept. NC and ND licences are refused:
// a sound effect is cut, mixed and synced into the edit, which is a change.
// Every file is recorded with its source, creator and licence, and listed in
// CREDITS.md next to it.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const API = (
  process.env.OPENVERSE_API ?? "https://api.openverse.org/v1"
).replace(/\/$/, "");
const UA =
  "MasterVideoPro/1.0 (Remotion sound effects; +https://openverse.org)";

/** Licences that allow commercial use and adaptation. */
export const ALLOWED_LICENSES = ["cc0", "pdm", "by", "by-sa"];
const MUSIC_WORDS =
  /\b(music|song|melody|loop|beat|bpm|chord|piano|guitar|vocal|singing|rap|jingle|theme|soundtrack|ambient music|drum loop)\b/i;

export const SFX_DIR = join(ROOT, "public/sfx/openverse");
export const SFX_MANIFEST = join(ROOT, "src/openverse/sfx.json");
export const IMG_DIR = join(ROOT, "public/images/openverse");
export const IMG_MANIFEST = join(ROOT, "src/openverse/images.json");

// ---------------------------------------------------------------- licences

/** True when an Openverse result may be used commercially in an edit. */
export const licenseAllows = (item) => {
  const license = String(item?.license ?? "").toLowerCase();
  if (!ALLOWED_LICENSES.includes(license)) return false;
  // The licence deed must be a Creative Commons page.
  try {
    const host = new URL(item.license_url).hostname;
    return (
      host === "creativecommons.org" || host.endsWith(".creativecommons.org")
    );
  } catch {
    return false;
  }
};

export const licenseName = (item) =>
  item.license === "cc0"
    ? "CC0 1.0"
    : item.license === "pdm"
      ? "Public Domain Mark 1.0"
      : `CC ${item.license.toUpperCase()} ${item.license_version ?? ""}`.trim();

/** Credit line, e.g. "“Whoosh 3” by jane (freesound), CC BY 4.0, <landing>". */
export const credit = (item) =>
  item.attribution ||
  `“${item.title || "Untitled"}” by ${item.creator || "unknown"}, ${licenseName(item)}, ${item.foreign_landing_url}`;

const record = (item) => ({
  id: item.id,
  title: item.title ?? "",
  creator: item.creator ?? "",
  creatorUrl: item.creator_url ?? "",
  provider: item.provider ?? item.source ?? "",
  license: item.license,
  licenseVersion: item.license_version ?? "",
  licenseUrl: item.license_url,
  sourceUrl: item.foreign_landing_url,
  openverseUrl: item.detail_url ?? "",
  attribution: credit(item),
});

// ---------------------------------------------------------------- sound choice

/** True when a result is a short, non-musical sound effect. */
const wordsOf = (item) =>
  [item.title ?? "", ...(item.tags ?? []).map((t) => t.name ?? t)]
    .join(" ")
    .toLowerCase();

/** True when a result is a short, non-musical sound effect without any `avoid` word. */
export const isSoundEffect = (item, [min, max], avoid = []) => {
  if (item.mature) return false;
  if (item.category && item.category !== "sound_effect") return false;
  if (Array.isArray(item.genres) && item.genres.length > 0) return false;
  const seconds = (item.duration ?? 0) / 1000;
  if (!seconds || seconds > Math.max(max * 2, 8) || seconds < min / 2)
    return false;
  const words = wordsOf(item);
  if (avoid.some((w) => words.includes(w.toLowerCase()))) return false;
  return !MUSIC_WORDS.test(words);
};

/** Higher is better: duration close to the ideal window, public domain first, words that match. */
export const score = (item, query, [min, max], prefer = []) => {
  const seconds = (item.duration ?? 0) / 1000;
  let s =
    seconds >= min && seconds <= max
      ? 10
      : 10 - Math.min(Math.abs(seconds - (seconds < min ? min : max)) * 4, 9);
  if (item.license === "cc0" || item.license === "pdm") s += 3;
  else if (item.license === "by") s += 1;
  const text =
    `${item.title ?? ""} ${(item.tags ?? []).map((t) => t.name ?? t).join(" ")}`.toLowerCase();
  for (const word of query.toLowerCase().split(/\s+/))
    if (text.includes(word)) s += 2;
  for (const word of prefer) if (text.includes(word.toLowerCase())) s += 3;
  if (/\.(wav|flac|mp3|ogg)$/i.test(item.url ?? "") || item.filetype) s += 0.5;
  return s;
};

/** Candidates that pass every check, best first. `effect` may hold `avoid`, `prefer` and `reject` (ids). */
export const rankSounds = (results, query, window, effect = {}) => {
  const reject = new Set(effect.reject ?? []);
  const seen = new Set();
  return results
    .filter((r) => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return (
        !reject.has(r.id) &&
        licenseAllows(r) &&
        isSoundEffect(r, window, effect.avoid) &&
        r.url
      );
    })
    .map((r) => ({ r, s: score(r, query, window, effect.prefer) }))
    .sort((a, b) => b.s - a.s)
    .map(({ r }) => r);
};

export const pickSound = (
  results,
  query,
  window,
  exclude = new Set(),
  effect = {},
) =>
  rankSounds(results, query, window, {
    ...effect,
    reject: [...(effect.reject ?? []), ...exclude],
  })[0];

// ---------------------------------------------------------------- HTTP

let token = process.env.OPENVERSE_TOKEN;

/**
 * Anonymous use is throttled hard (shared cloud and CI addresses run out fast).
 * With OPENVERSE_CLIENT_ID and OPENVERSE_CLIENT_SECRET (from registering at
 * https://api.openverse.org/v1/#tag/auth) a token is fetched once per run.
 */
const authorize = async (fetchImpl) => {
  const id = process.env.OPENVERSE_CLIENT_ID;
  const secret = process.env.OPENVERSE_CLIENT_SECRET;
  if (token || !id || !secret) return;
  const res = await fetchImpl(`${API}/auth_tokens/token/`, {
    method: "POST",
    headers: {
      "User-Agent": UA,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: id,
      client_secret: secret,
    }),
  });
  if (!res.ok)
    throw new Error(
      `Openverse token request failed (${res.status}); check OPENVERSE_CLIENT_ID and OPENVERSE_CLIENT_SECRET`,
    );
  token = (await res.json()).access_token;
};

const headers = () => {
  const h = { "User-Agent": UA, Accept: "application/json" };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
};

export const get = async (path, params = {}, fetchImpl = fetch) => {
  const url = new URL(`${API}${path}`);
  for (const [k, v] of Object.entries(params))
    if (v !== undefined) url.searchParams.set(k, String(v));
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      await authorize(fetchImpl);
      res = await fetchImpl(url, { headers: headers() });
    } catch (err) {
      const cause = err?.cause?.code || err?.cause?.message || err.message;
      throw new Error(
        `Cannot reach ${url.host} (${cause}). If this runs behind a proxy, ${url.host} must be allowed.`,
      );
    }
    if (res.status === 429) {
      const wait = Number(res.headers.get("retry-after") ?? 5);
      if (attempt >= 3 || wait > 120) {
        throw new Error(
          `Openverse rate limit reached (free again in ${Math.round(wait / 60)} min). ` +
            "Set OPENVERSE_CLIENT_ID and OPENVERSE_CLIENT_SECRET (register at https://api.openverse.org/v1/#tag/auth) for a higher limit.",
        );
      }
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    if (!res.ok)
      throw new Error(
        `Openverse ${res.status} for ${url.pathname}${url.search}: ${(await res.text()).slice(0, 200)}`,
      );
    return res.json();
  }
};

export const searchAudio = (q, fetchImpl) =>
  get(
    "/audio/",
    {
      q,
      license: ALLOWED_LICENSES.join(","),
      mature: false,
      page_size: 20,
    },
    fetchImpl,
  );

export const searchImages = (q, count, fetchImpl) =>
  get(
    "/images/",
    {
      q,
      license: ALLOWED_LICENSES.join(","),
      mature: false,
      page_size: Math.min(Math.max(count * 3, 10), 20),
    },
    fetchImpl,
  );

/** Re-reads one item from Openverse and checks that its licence still allows use. */
export const verify = async (kind, item, fetchImpl) => {
  const fresh = await get(`/${kind}/${item.id}/`, {}, fetchImpl);
  if (!licenseAllows(fresh) || fresh.license !== item.license) {
    throw new Error(
      `Licence of ${item.id} changed to ${fresh.license}; skipped`,
    );
  }
  return fresh;
};

const download = async (url, file) => {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Download ${res.status} for ${url}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
};

// ---------------------------------------------------------------- audio processing

const hasFfmpeg = () => {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};

/** Mono 48 kHz WAV: leading silence trimmed, at most `maxSeconds`, faded out, peak at -1 dBFS. */
const toWav = (input, output, maxSeconds) => {
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    input,
    "-af",
    `silenceremove=start_periods=1:start_threshold=-50dB,atrim=0:${maxSeconds},afade=t=out:st=${Math.max(maxSeconds - 0.08, 0)}:d=0.08,dynaudnorm=p=0.89:m=1`,
    "-ac",
    "1",
    "-ar",
    "48000",
    "-c:a",
    "pcm_s16le",
    output,
  ]);
};

/** Length and loudest moment of a 16-bit mono WAV, in milliseconds. */
export const wavInfo = (file) => {
  const buf = readFileSync(file);
  let p = 12;
  let rate = 48000;
  while (p < buf.length - 8) {
    const id = buf.toString("ascii", p, p + 4);
    const size = buf.readUInt32LE(p + 4);
    if (id === "fmt ") rate = buf.readUInt32LE(p + 12);
    if (id === "data") {
      const start = p + 8;
      const n = Math.floor(Math.min(size, buf.length - start) / 2);
      let peak = 0;
      let at = 0;
      for (let i = 0; i < n; i++) {
        const v = Math.abs(buf.readInt16LE(start + i * 2));
        if (v > peak) [peak, at] = [v, i];
      }
      return {
        durationMs: Math.round((n / rate) * 1000),
        peakMs: Math.round((at / rate) * 1000),
      };
    }
    p += 8 + size + (size % 2);
  }
  throw new Error(`No audio data in ${file}`);
};

// ---------------------------------------------------------------- commands

const readJson = (file, fallback) =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback;
const writeJson = (file, data) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
};

const writeCredits = (dir, title, entries) => {
  const lines = [
    `# ${title}`,
    "",
    "From Openverse (https://openverse.org). Licences allow commercial use and changes.",
    "Keep these credits with any video that uses the files (for example in the video description).",
    "",
    ...entries.map(([name, r]) => `- **${name}**: ${r.attribution}`),
    "",
  ];
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "CREDITS.md"), lines.join("\n"));
};

export const test = async (fetchImpl) => {
  const data = await searchAudio("whoosh", fetchImpl);
  const ok = (data.results ?? []).filter((r) => licenseAllows(r));
  console.log(
    `Openverse OK at ${API}: ${data.result_count ?? 0} whoosh results, ${ok.length} of the first ${data.results?.length ?? 0} allow commercial use.`,
  );
  return data;
};

const sfx = async (names, dryRun, missingOnly) => {
  const effects = readJson(join(ROOT, "scripts/openverse-effects.json"), {});
  const manifest = readJson(SFX_MANIFEST, { effects: {} });
  const todo = (names.length ? names : Object.keys(effects)).filter(
    (n) => !missingOnly || !manifest.effects[n],
  );
  if (!todo.length) console.log("Every effect already has an Openverse file.");
  const ffmpeg = hasFfmpeg();
  if (!dryRun) mkdirSync(SFX_DIR, { recursive: true });
  const failures = [];
  let fetched = 0;
  try {
    for (const name of todo) {
      const effect = effects[name];
      if (!effect)
        throw new Error(
          `Unknown effect "${name}". Known: ${Object.keys(effects).join(", ")}`,
        );
      const window = effect.seconds;
      // Search every query, then take the best candidate across all of them.
      const pool = [];
      for (const q of effect.queries) {
        try {
          const { results = [] } = await searchAudio(q, undefined);
          pool.push(...results);
        } catch (err) {
          if (/rate limit/.test(err.message)) throw err;
          console.warn(`  ${name}: ${err.message}`);
        }
      }
      let chosen;
      const query = effect.queries[0];
      for (const pick of rankSounds(pool, query, window, effect).slice(0, 5)) {
        try {
          chosen = { item: await verify("audio", pick), query };
          break;
        } catch (err) {
          console.warn(`  ${name}: ${err.message}`);
        }
      }
      if (!chosen) {
        failures.push(name);
        console.warn(`✗ ${effect.label}: no commercial-use sound effect found`);
        continue;
      }
      const { item } = chosen;
      console.log(
        `✓ ${effect.label} ← “${item.title}” by ${item.creator} (${licenseName(item)}, ${(item.duration / 1000).toFixed(2)} s, query “${query}”)`,
      );
      if (dryRun) continue;

      const ext = (
        item.filetype ||
        new URL(item.url).pathname.split(".").pop() ||
        "mp3"
      ).toLowerCase();
      const raw = join(SFX_DIR, `${name}.source.${ext}`);
      await download(item.url, raw);
      let file = `${name}.${ext}`;
      let info = { durationMs: item.duration, peakMs: 0 };
      if (ffmpeg) {
        file = `${name}.wav`;
        toWav(raw, join(SFX_DIR, file), Math.min(window[1] * 1.5, 6));
        info = wavInfo(join(SFX_DIR, file));
        execFileSync("rm", ["-f", raw]);
      } else {
        execFileSync("mv", [raw, join(SFX_DIR, file)]);
        console.warn(
          "  FFmpeg missing: kept the original file, untrimmed, peak at its start.",
        );
      }
      manifest.effects[name] = {
        label: effect.label,
        file: `sfx/openverse/${file}`,
        volume: effect.volume,
        ...info,
        ...record(item),
      };
      fetched += 1;
    }
  } finally {
    // Keep what was fetched even when a later search fails. With nothing new,
    // leave the files alone (no new timestamp, so no empty commit from the Action).
    if (!dryRun && fetched) {
      manifest.updated = new Date().toISOString();
      writeJson(SFX_MANIFEST, manifest);
      writeCredits(
        SFX_DIR,
        "Sound effect credits",
        Object.entries(manifest.effects).map(([, r]) => [r.label, r]),
      );
    }
  }
  if (failures.length) process.exitCode = 1;
};

const images = async (query, count, dryRun) => {
  if (!query)
    throw new Error('Give a search, e.g. images "smartphone" --count 4');
  const { results = [] } = await searchImages(query, count);
  const picks = results
    .filter((r) => licenseAllows(r) && !r.mature && r.url)
    .slice(0, count);
  const manifest = readJson(IMG_MANIFEST, { images: [] });
  if (!dryRun) mkdirSync(IMG_DIR, { recursive: true });
  for (const pick of picks) {
    let item;
    try {
      item = await verify("images", pick);
    } catch (err) {
      console.warn(`  ${err.message}`);
      continue;
    }
    const ext = (
      item.filetype ||
      new URL(item.url).pathname.split(".").pop() ||
      "jpg"
    )
      .toLowerCase()
      .replace("jpeg", "jpg");
    const file = `${query
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${item.id.slice(0, 8)}.${ext}`;
    console.log(
      `✓ ${file} ← “${item.title}” by ${item.creator} (${licenseName(item)}, ${item.width}×${item.height})`,
    );
    if (dryRun) continue;
    await download(item.url, join(IMG_DIR, file));
    manifest.images = manifest.images.filter((i) => i.id !== item.id);
    manifest.images.push({
      query,
      file: `images/openverse/${file}`,
      width: item.width,
      height: item.height,
      ...record(item),
    });
  }
  if (!picks.length) {
    console.warn(`✗ No commercial-use images for “${query}”`);
    process.exitCode = 1;
  }
  if (!dryRun) {
    writeJson(IMG_MANIFEST, manifest);
    writeCredits(
      IMG_DIR,
      "Image credits",
      manifest.images.map((i) => [i.file.split("/").pop(), i]),
    );
  }
};

const main = async () => {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const countAt = args.indexOf("--count");
  const count = countAt >= 0 ? Number(args[countAt + 1]) || 4 : 4;
  const rest = args.filter(
    (a, i) => !a.startsWith("--") && (countAt < 0 || i !== countAt + 1),
  );
  const [command, ...params] = rest;
  if (command === "test") await test();
  else if (command === "sfx")
    await sfx(params, dryRun, args.includes("--missing"));
  else if (command === "images") await images(params.join(" "), count, dryRun);
  else {
    console.log(
      'Usage: node scripts/openverse.mjs test | sfx [name ...] [--missing] [--dry-run] | images "query" [--count N] [--dry-run]',
    );
    process.exitCode = 2;
  }
};

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((err) => {
    console.error(`Openverse: ${err.message}`);
    process.exit(1);
  });
}
