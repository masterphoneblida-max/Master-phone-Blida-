// node --test scripts/openverse.test.mjs  (no network needed)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  credit,
  get,
  isSoundEffect,
  licenseAllows,
  pickSound,
  rankSounds,
  searchAudio,
  wavInfo,
} from "./openverse.mjs";

const item = (over) => ({
  id: "a1",
  title: "Whoosh fast",
  creator: "someone",
  license: "cc0",
  license_version: "1.0",
  license_url: "https://creativecommons.org/publicdomain/zero/1.0/",
  foreign_landing_url: "https://freesound.org/s/1/",
  url: "https://cdn.example/1.mp3",
  category: "sound_effect",
  genres: [],
  tags: [{ name: "whoosh" }],
  duration: 800,
  mature: false,
  ...over,
});

test("licences: commercial use and changes only", () => {
  for (const l of ["cc0", "pdm", "by", "by-sa"])
    assert.ok(licenseAllows(item({ license: l })), l);
  for (const l of [
    "by-nc",
    "by-nd",
    "by-nc-sa",
    "by-nc-nd",
    "sampling+",
    "nc-sampling+",
    "",
  ])
    assert.ok(!licenseAllows(item({ license: l })), l);
  assert.ok(!licenseAllows(item({ license_url: "https://evil.example/cc0" })));
});

test("sound effects: music, long files and mature items are refused", () => {
  const w = [0.3, 2.5];
  assert.ok(isSoundEffect(item(), w));
  assert.ok(!isSoundEffect(item({ category: "music" }), w));
  assert.ok(!isSoundEffect(item({ genres: ["electronic"] }), w));
  assert.ok(!isSoundEffect(item({ title: "Whoosh loop 120 bpm" }), w));
  assert.ok(!isSoundEffect(item({ duration: 30000 }), w));
  assert.ok(!isSoundEffect(item({ mature: true }), w));
});

test("pick: best duration and licence wins, NC never", () => {
  const results = [
    item({
      id: "nc",
      license: "by-nc",
      license_url: "https://creativecommons.org/licenses/by-nc/4.0/",
    }),
    item({ id: "long", duration: 6000 }),
    item({
      id: "by",
      license: "by",
      license_url: "https://creativecommons.org/licenses/by/4.0/",
    }),
    item({ id: "cc0" }),
  ];
  assert.equal(pickSound(results, "whoosh", [0.3, 2.5]).id, "cc0");
  assert.equal(
    pickSound(results, "whoosh", [0.3, 2.5], new Set(["cc0"])).id,
    "by",
  );
  assert.equal(pickSound([results[0]], "whoosh", [0.3, 2.5]), undefined);
});

test("credit falls back to title, creator, licence and source", () => {
  const by = item({ license: "by", license_version: "4.0" });
  assert.equal(
    credit(by),
    "“Whoosh fast” by someone, CC BY 4.0, https://freesound.org/s/1/",
  );
  assert.equal(credit(item({ attribution: "Given" })), "Given");
});

test("search asks Openverse for commercial-use, non-mature audio only", async () => {
  let asked;
  const fake = async (url) => {
    asked = url;
    return {
      ok: true,
      status: 200,
      json: async () => ({ result_count: 1, results: [item()] }),
    };
  };
  const data = await searchAudio("whoosh", fake);
  assert.equal(data.results.length, 1);
  assert.equal(asked.pathname, "/v1/audio/");
  assert.equal(asked.searchParams.get("license"), "cc0,pdm,by,by-sa");
  assert.equal(asked.searchParams.get("mature"), "false");
});

test("a blocked host gives a clear message", async () => {
  const fake = async () => {
    throw Object.assign(new TypeError("fetch failed"), {
      cause: { code: "ECONNREFUSED" },
    });
  };
  await assert.rejects(
    get("/audio/", {}, fake),
    /Cannot reach api\.openverse\.org \(ECONNREFUSED\)/,
  );
});

test("wavInfo finds length and peak", () => {
  const dir = mkdtempSync(join(tmpdir(), "ov-"));
  const f = join(dir, "t.wav");
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-f",
    "lavfi",
    "-i",
    "sine=f=440:d=1",
    "-af",
    "volume='if(between(t,0.4,0.45),1,0.1)':eval=frame",
    "-ac",
    "1",
    "-ar",
    "48000",
    "-c:a",
    "pcm_s16le",
    f,
  ]);
  const { durationMs, peakMs } = wavInfo(f);
  assert.ok(Math.abs(durationMs - 1000) < 5, String(durationMs));
  assert.ok(peakMs >= 380 && peakMs <= 480, String(peakMs));
});

test("a long rate-limit wait stops at once with a clear message", async () => {
  const fake = async () => ({
    ok: false,
    status: 429,
    headers: new Headers({ "retry-after": "36905" }),
    text: async () => "",
  });
  await assert.rejects(
    get("/audio/", {}, fake),
    /rate limit reached .*OPENVERSE_CLIENT_ID/,
  );
});

test("effect rules: avoid words, rejected ids and preferred words", () => {
  const w = [0.8, 4];
  const punch = item({ id: "punch", title: "PUNCH-BOXING-01", duration: 2000 });
  const plain = item({ id: "plain", title: "Impact 3", duration: 2000 });
  const boom = item({ id: "boom", title: "Cinematic boom", duration: 2500 });
  const rule = {
    avoid: ["punch", "boxing"],
    prefer: ["cinematic", "boom"],
    reject: ["plain"],
  };
  assert.deepEqual(
    rankSounds([punch, plain, boom], "impact", w, rule).map((r) => r.id),
    ["boom"],
  );
  // Without the rule, the punch is an ordinary candidate.
  assert.equal(rankSounds([punch], "impact", w).length, 1);
});
