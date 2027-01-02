// MASTER CINEMA 360 quality control of a finished file, in about a minute:
//   node scripts/cinema-check.mjs out/film.mp4 [public/FILM/voice-clean.wav]
// Fails on a wrong format, wrong loudness, black, frozen or flat pictures, or a
// voice that is out of step with the source. Writes out/check-NAME.png, a contact
// sheet that still has to be looked at: text, faces, IMEI, product shape.
import { execFile } from "node:child_process";
import { basename } from "node:path";

const [file, voice] = process.argv.slice(2);
if (!file)
  throw new Error("usage: node scripts/cinema-check.mjs FILE.mp4 [VOICE.wav]");
const sh = (cmd, args, raw = false) =>
  new Promise((ok, no) =>
    execFile(
      cmd,
      args,
      { maxBuffer: 1 << 29, encoding: raw ? "buffer" : "utf8" },
      (e, out, err) =>
        e
          ? no(new Error(`${cmd}: ${String(err).slice(-600)}`))
          : ok(raw ? out : out + err),
    ),
  );
const bad = [];
const want = (ok, text) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${text}`);
  if (!ok) bad.push(text);
};
const envelope = async (path) => {
  const b = await sh(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      path,
      "-vn",
      "-ac",
      "1",
      "-ar",
      "8000",
      "-af",
      "highpass=f=200,lowpass=f=3000",
      "-f",
      "s16le",
      "-",
    ],
    true,
  );
  const s = new Int16Array(b.buffer, b.byteOffset, b.length >> 1);
  return Float64Array.from({ length: Math.floor(s.length / 80) }, (_, i) => {
    let e = 0;
    for (let j = 0; j < 80; j++) e += Math.abs(s[i * 80 + j]);
    return Math.log1p(e / 80);
  });
};
const sheet = `out/check-${basename(file, ".mp4")}.png`;
const [probe, loud, picture, light, , a, b] = await Promise.all([
  sh("ffprobe", [
    "-v",
    "error",
    "-show_streams",
    "-show_format",
    "-of",
    "json",
    file,
  ]).then(JSON.parse),
  sh("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    file,
    "-vn",
    "-af",
    "ebur128=peak=true",
    "-f",
    "null",
    "-",
  ]),
  sh("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    file,
    "-an",
    "-vf",
    "scale=270:-2,blackdetect=d=0.06:pix_th=0.08,freezedetect=n=0.0004:d=0.6",
    "-f",
    "null",
    "-",
  ]),
  sh("ffmpeg", [
    "-v",
    "error",
    "-i",
    file,
    "-an",
    "-vf",
    "fps=3,scale=90:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-",
    "-f",
    "null",
    "-",
  ]),
  sh("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    file,
    "-vf",
    "fps=2,scale=150:-2,tile=15x8:padding=4:color=gray",
    "-frames:v",
    "1",
    "-update",
    "1",
    sheet,
  ]),
  envelope(file),
  voice ? envelope(voice) : null,
]);
const v = probe.streams.find((s) => s.codec_type === "video");
const s = probe.streams.find((x) => x.codec_type === "audio");
const seconds = Number(probe.format.duration);
want(v.width === 1080 && v.height === 1920, `size ${v.width}x${v.height}`);
want(
  v.codec_name === "h264" && v.pix_fmt === "yuv420p",
  `video ${v.codec_name} ${v.pix_fmt} ${v.r_frame_rate}`,
);
want(s?.codec_name === "aac", `sound ${s?.codec_name}`);
want(
  Math.abs(Number(v.duration) - Number(s?.duration)) < 0.1,
  `picture ${v.duration}s, sound ${s?.duration}s`,
);
want(
  probe.format.size / 2 ** 20 < 200,
  `${(probe.format.size / 2 ** 20).toFixed(1)} MB, ${seconds.toFixed(1)} s`,
);
const lufs = Number([...loud.matchAll(/I:\s+(-[\d.]+) LUFS/g)].at(-1)[1]);
const peak = Number([...loud.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].at(-1)[1]);
want(lufs > -17.5 && lufs < -12.5, `loudness ${lufs} LUFS`);
want(peak < -0.5, `true peak ${peak} dB`);
const black = [...picture.matchAll(/black_start:([\d.]+)/g)].map((m) => m[1]);
const still = [...picture.matchAll(/freeze_start: ([\d.]+)/g)]
  .map((m) => Number(m[1]))
  .filter((t) => t < seconds - 2.5);
want(!black.length, `black pictures: ${black.join(", ") || "none"}`);
want(!still.length, `frozen pictures: ${still.join(", ") || "none"}`);
const y = [...light.matchAll(/YAVG=([\d.]+)/g)].map((m) => Number(m[1]));
want(
  Math.max(...y) - Math.min(...y) > 30,
  `light travels from ${Math.min(...y)} to ${Math.max(...y)}`,
);
if (b) {
  // the voice may not be shifted against the track it was timed on
  const score = (lag) => {
    let [xy, xx, yy, mx, my, n] = [0, 0, 0, 0, 0, 0];
    for (let i = 30; i < b.length - 30 && i + lag < a.length; i++) {
      xy += b[i] * a[i + lag];
      xx += b[i] ** 2;
      yy += a[i + lag] ** 2;
      mx += b[i];
      my += a[i + lag];
      n++;
    }
    return (
      (xy / n - (mx * my) / n ** 2) /
      Math.sqrt((xx / n - (mx / n) ** 2) * (yy / n - (my / n) ** 2))
    );
  };
  const lags = Array.from({ length: 61 }, (_, i) => i - 30);
  const best = lags.reduce((p, q) => (score(q) > score(p) ? q : p));
  want(
    Math.abs(best) <= 2 && score(best) > 0.6,
    `voice offset ${best * 10} ms, likeness ${score(best).toFixed(2)}`,
  );
}
console.log(`look at ${sheet}`);
if (bad.length) process.exit(1);
