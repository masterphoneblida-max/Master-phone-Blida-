#!/usr/bin/env python3
"""Automatic sound design for a MASTER VIDEO PRO montage, with the Real SFX skill.

  python3 scripts/sound-design.py VIDEO.mp4 CUES.json [--out out/NAME] [--plan] [--voice-depth normal]

VIDEO.mp4 is the montage rendered WITHOUT sound effects (the original voice, and music if any).
CUES.json is its sheet of sound moments (src/lib/cues.ts, written by scripts/export-cues.mjs).

What it does:
  1. Describes the project's sound library (public/sfx/openverse, commercial-use files from Openverse)
     to Real SFX in a catalog (catalog.json), and indexes it in out/.real-sfx/.
  2. Turns each moment into a Real SFX event on its exact frame: price -> cinematic impact, move -> whoosh,
     camera -> shutter, spec -> digital sound, transition -> wipe, pop, notify, glitch, info -> lighter impact.
  3. Thins crowded moments (at most 2 sounds in 0.3 s, one impact per second) by priority, so layers never pile up.
  4. Runs Real SFX (from_cues.py, mix.py --voice-safe): real sounds, peak on the frame, pitch varied on repeats,
     effects ducked under the voice, the voice untouched, a -1 dBTP ceiling.
  5. Checks the result (frame accuracy, effects under the voice, clipping, repeats) and writes:
       NAME.mp4             the final film (video copied, new audio)
       NAME_sfx.wav         the effects alone, as they sit in the mix (48 kHz, 24-bit)
       NAME_credits.md      every sound used, with its source and licence
       NAME_report.json     the checks, and the Real SFX cue report and critique next to it

Only Python 3 (standard library) and FFmpeg are needed. Nothing is downloaded.
"""
import argparse
import array
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent             # master-video-pro
REPO = ROOT.parent
SKILL = REPO / ".claude" / "skills" / "real-sfx"
LIB = ROOT / "public" / "sfx" / "openverse"
MANIFEST = ROOT / "src" / "openverse" / "sfx.json"
UISFX = SKILL / "vendor" / "node_modules" / "uisfx"

# Openverse effect name -> the pack type Real SFX reads from catalog.json (it decides the role of the sound).
# A name with a digit after it (whoosh2) is a second take of the same kind.
CATALOG_TYPES = {
    "whoosh": "whoosh", "transition": "whoosh", "impact": "impact", "shutter": "camera", "glitch": "glitch",
    "pop": "pop", "notification": "chime", "digital": "ui",
}

# MASTER VIDEO PRO moment -> (Real SFX kind, gain, priority when moments crowd)
MOMENTS = {
    "price": ("hit", 1.0, 6),
    "camera": ("camera", 1.0, 5),
    "info": ("hit", 0.7, 4),
    "transition": ("wipe", 1.0, 3),
    "move": ("whoosh", 1.0, 2),
    "spec": ("spec", 0.8, 2),
    "notify": ("chime", 0.8, 2),
    "pop": ("pop", 1.0, 1),
    "glitch": ("glitch", 0.8, 1),
}
IMPACT_GAP_S = 1.0          # two impacts closer than this sound like one muddy hit
CROWD_WINDOW_S = 0.3        # at most CROWD_MAX sounds start in this window
CROWD_MAX = 2
SPEC_LADDER = [0, 2, 4, 2]  # semitones
IMPACT_HP = 140             # Hz, highpass of impacts over a voice
VOICE_MARGIN_DB = 3.0       # over speech, effects stay at least this far under the voice
# when the check finds an effect too close to the voice: duck deeper, then lower the effects
ATTEMPTS = [("normal", 0.0), ("deep", 0.0), ("deep", -3.0), ("deep", -6.0)]


def run(cmd, **kw):
    print("$", " ".join(str(c) for c in cmd), flush=True)
    r = subprocess.run([str(c) for c in cmd], text=True, encoding="utf-8", errors="replace", **kw)
    if r.returncode:
        sys.exit(f"failed ({r.returncode}): {cmd[0]} {cmd[1] if len(cmd) > 1 else ''}")
    return r


def probe_duration(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def pcm_mono(path, rate=8000):
    """Mono float samples of a file's audio (standard library only)."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(path), "-vn", "-ac", "1", "-ar", str(rate),
                        "-f", "s16le", "-"], capture_output=True)
    a = array.array("h")
    a.frombytes(r.stdout[: len(r.stdout) // 2 * 2])
    return a


def window_db(samples, rate, win_s=0.05):
    import math
    n = int(rate * win_s)
    out = []
    for i in range(0, len(samples) - n + 1, n):
        seg = samples[i:i + n]
        ms = sum(x * x for x in seg) / n
        out.append(10 * math.log10(ms / (32768.0 ** 2)) if ms > 0 else -120.0)
    return out


def peak_db(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-nostdin", "-i", str(path), "-vn", "-af",
                        "volumedetect", "-f", "null", "-"], capture_output=True, text=True, errors="replace")
    for line in r.stderr.splitlines():
        if "max_volume:" in line:
            return float(line.split("max_volume:")[1].split()[0])
    return None


# ------------------------------------------------------------------ library
def write_catalog():
    """catalog.json next to the Openverse files: the type of every file, from the manifest."""
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {"effects": {}}
    rows = []
    for name, rec in sorted(manifest.get("effects", {}).items()):
        base = name.rstrip("0123456789")
        ptype = CATALOG_TYPES.get(base)
        f = ROOT / "public" / rec["file"]
        if not ptype or not f.exists():
            continue
        rows.append({"type": ptype, "file": f.name,
                     "source": f"{rec.get('label', name)} / {rec.get('title', '')}",
                     "license": rec.get("license"), "creator": rec.get("creator"), "url": rec.get("sourceUrl")})
    (LIB / "catalog.json").write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return manifest, rows


def real_sfx_env(work):
    """A config of our own (absolute paths), so the skill runs from any folder and its own files stay as shipped."""
    cfg = json.loads((SKILL / "config.json").read_text(encoding="utf-8"))
    cfg["libraries"] = [{"name": "openverse", "path": str(LIB), "tier": "main"}]
    cfg["uisfx"] = {"path": str(UISFX), "default_pack": "scifi"}
    cfg["index_path"] = str(work / "library_index.json")
    (work / "config.json").write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    return dict(os.environ, REAL_SFX_CONFIG=str(work / "config.json"), REAL_SFX_INDEX=str(work / "library_index.json"),
                REAL_SFX_STEADY=str(work / "ambience_steady.json"), PYTHONUTF8="1")


def roles_in_index(work):
    idx = json.loads((work / "library_index.json").read_text(encoding="utf-8"))
    items = idx.get("items", idx if isinstance(idx, list) else [])
    roles = set()
    for it in items:
        roles.update(it.get("roles") or [it.get("role")])
    return roles


# ------------------------------------------------------------------ cues
def plan_events(sheet, roles):
    """MASTER VIDEO PRO moments -> Real SFX events, thinned so the layers never pile up."""
    fps = sheet["fps"]
    cand = []
    for c in sheet["cues"]:
        if c["type"] not in MOMENTS:
            sys.exit(f"unknown sound moment {c['type']!r} at frame {c['frame']}")
        kind, g, prio = MOMENTS[c["type"]]
        cand.append({"frame": c["frame"], "t": round(c["frame"] / fps, 4), "moment": c["type"], "kind": kind,
                     "g": round(g * c.get("gain", 1.0), 3), "prio": prio, "len": c.get("len"), "note": c.get("note")})
    kept, dropped = [], []
    for e in sorted(cand, key=lambda e: (-e["prio"], e["t"])):
        near = [k for k in kept if abs(k["t"] - e["t"]) < CROWD_WINDOW_S]
        if len(near) >= CROWD_MAX:
            dropped.append({**e, "why": f"{CROWD_MAX} louder sounds within {CROWD_WINDOW_S} s"})
            continue
        if e["kind"] == "hit" and any(k["kind"] == "hit" and abs(k["t"] - e["t"]) < IMPACT_GAP_S for k in kept):
            dropped.append({**e, "why": f"another impact within {IMPACT_GAP_S} s"})
            continue
        kept.append(e)
    kept.sort(key=lambda e: e["t"])
    events, run_n, last_spec = [], 0, None
    for e in kept:
        ev = {"t": e["t"], "type": e["kind"], "g": e["g"]}
        if e["len"]:
            ev["len"] = e["len"]
        if e["kind"] == "spec":
            # lines of specs one after another climb a small ladder (0, +2, +4 semitones, then back), so the same
            # digital sound never repeats at the same pitch; Real SFX reads `freq` ratios as pitch steps
            run_n = run_n + 1 if last_spec is not None and e["t"] - last_spec < 1.5 else 0
            last_spec = e["t"]
            ev["freq"] = round(440 * 2 ** (SPEC_LADDER[run_n % len(SPEC_LADDER)] / 12), 2)
        events.append(ev)
    return kept, dropped, events


def kind_flags(roles):
    """Where the kinds Real SFX does not know by these names get their sound."""
    flags = []
    # digital spec lines: a real digital recording when the library has one, otherwise uisfx's sci-fi
    # progress step (CC0, the one synthesized source Real SFX allows, for interface moments only)
    if "data" in roles:
        flags += ["--kind", "spec=role:data,max_dur=0.6"]
    else:
        flags += ["--kind", "spec=uisfx:progress-step"]
    return flags


# ------------------------------------------------------------------ checks
def check_result(stem, video, kept, fps, speech_rate=8000):
    resolved = json.loads(Path(f"{stem}_resolved_cues.json").read_text(encoding="utf-8"))
    cues = [c for c in resolved["cues"] if not c.get("bed") and not c.get("texture")]
    frame = 1.0 / fps
    # 1. frame accuracy: where the sound's anchor really sits (its peak; the arrival of a whoosh; the attack of a
    # click or pop), from the placement and the peak Real SFX measured in the file, against the moment's frame
    def anchor(c):
        if c["anchor"] == "arrive" and c.get("arrive_time") is not None:
            return c["start"] + c["arrive_time"]
        if c["anchor"] == "peak":
            return c["start"] + c["peak_time"]
        return c["start"] + (c.get("onset_shift_ms") or 0) / 1000
    offs = []
    for e in kept:
        near = min(cues, key=lambda c: abs(c["t"] - e["t"]), default=None)
        offs.append((e, None if near is None or abs(near["t"] - e["t"]) > frame else anchor(near) - e["t"]))
    worst = max((abs(o) for _, o in offs if o is not None), default=0.0)
    missing = [e for e, o in offs if o is None or abs(o) > frame / 2]
    # 2. effects under the voice: wherever the voice speaks (its level over the surrounding 300 ms, so a dip
    # between two syllables still counts as speech), the effects stay at least VOICE_MARGIN_DB under it
    orig = window_db(pcm_mono(video, speech_rate), speech_rate)
    sfx = window_db(pcm_mono(f"{stem}_sfx.wav", speech_rate), speech_rate)
    n = min(len(orig), len(sfx))
    phrase = [max(orig[max(0, i - 3):i + 4]) for i in range(n)]
    speech = [i for i in range(n) if phrase[i] > -40]
    over = [i for i in speech if sfx[i] > phrase[i] - VOICE_MARGIN_DB]
    margin = sorted(phrase[i] - sfx[i] for i in speech if sfx[i] > -90)
    # 3. clipping
    peak = peak_db(f"{stem}.mp4")
    # 4. repeats: the same file at the same pitch twice in a row is heard as a loop
    seq = [(Path(c["file"]).name, c.get("pitch", 0)) for c in sorted(cues, key=lambda c: c["t"])]
    repeats = sum(1 for a, b in zip(seq, seq[1:]) if a == b)
    checks = {
        "frame_accuracy": {"ok": not missing, "worst_offset_ms": round(1000 * worst, 1),
                           "tolerance_ms": round(500 * frame, 1),
                           "off_by_more_than_a_frame": [m["note"] or m["moment"] for m in missing]},
        "voice_protection": {"ok": not over, "speech_windows": len(speech), "margin_db": VOICE_MARGIN_DB,
                             "windows_too_close_to_voice": [round(i * 0.05, 2) for i in over][:20],
                             "median_voice_over_effects_db": round(margin[len(margin) // 2], 1) if margin else None},
        "no_clipping": {"ok": peak is not None and peak <= -0.5, "max_volume_db": peak},
        "no_repeats": {"ok": repeats == 0, "same_sound_same_pitch_in_a_row": repeats},
        "durations": {"video_s": round(probe_duration(video), 3), "final_s": round(probe_duration(f"{stem}.mp4"), 3),
                      "sfx_wav_s": round(probe_duration(f"{stem}_sfx.wav"), 3)},
    }
    checks["durations"]["ok"] = (abs(checks["durations"]["final_s"] - checks["durations"]["video_s"]) <= frame * 1.5
                                 and abs(checks["durations"]["sfx_wav_s"] - checks["durations"]["video_s"]) <= frame)
    return resolved, cues, checks


def write_credits(stem, cues, manifest):
    by_file = {Path(r["file"]).name: r for r in manifest.get("effects", {}).values()}
    lines = ["# Sound effect credits", "",
             "Every sound in this film, with its source and licence. All allow commercial use; none is music.",
             "Copy the CC BY lines into the video description.", ""]
    seen = set()
    for c in sorted(cues, key=lambda c: c["t"]):
        name = Path(c["file"]).name
        key = (name, "uisfx" in c["file"])
        if key in seen:
            continue
        seen.add(key)
        rec = by_file.get(name)
        if rec and str(LIB) in str(Path(c["file"]).resolve()):
            lines.append(f"- {rec['label']}: {rec['attribution']} Source: {rec.get('sourceUrl', '')}")
        elif "uisfx" in c["file"]:
            lines.append(f"- {Path(c['file']).parent.name}/{name}: uisfx 0.4.0 by Yuki Capital, sounds dedicated to "
                         "the public domain (CC0 1.0). https://uisfx.com")
        else:
            lines.append(f"- {name}: source not recorded, check before publishing")
    Path(f"{stem}_credits.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def deliver(mix_stem, stem):
    """The Real SFX outputs under the montage's names; the SFX WAV is the ducked effects at the mix's level."""
    shutil.copy(f"{mix_stem}.mp4", f"{stem}.mp4")
    res = json.loads(Path(f"{mix_stem}_resolved_cues.json").read_text(encoding="utf-8"))
    src = res.get("sfx_ducked") or f"{mix_stem}_sfx_track.wav"
    gain = (res.get("loudness") or {}).get("gain_db") or 0.0
    dur = probe_duration(f"{stem}.mp4")
    # padded to the film's length, so the WAV lines up with the MP4 from frame 0 to the last frame in any editor
    run(["ffmpeg", "-v", "error", "-y", "-nostdin", "-i", src, "-af",
         f"volume={gain:.2f}dB,alimiter=limit=0.89:level=0:latency=1,apad=whole_dur={dur:.3f}", "-t", f"{dur:.3f}",
         "-c:a", "pcm_s24le", "-ar", "48000", f"{stem}_sfx.wav"])
    for suffix in ("_resolved_cues.json", "_cue_report.md"):
        shutil.copy(f"{mix_stem}{suffix}", f"{stem}{suffix}")


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("cues")
    ap.add_argument("--out", help="output stem (default: out/<cue sheet composition>)")
    ap.add_argument("--plan", action="store_true", help="show what goes where, render nothing")
    ap.add_argument("--voice-depth", choices=["light", "normal", "deep"], default="normal")
    ap.add_argument("--no-voice", action="store_true", help="the film has no voice: no ducking under speech")
    a = ap.parse_args()

    for t in ("ffmpeg", "ffprobe"):
        if not shutil.which(t):
            sys.exit(f"{t} not found: install FFmpeg")
    if not (SKILL / "scripts" / "mix.py").exists():
        sys.exit(f"Real SFX is not installed at {SKILL}")
    video = Path(a.video).resolve()
    sheet = json.loads(Path(a.cues).read_text(encoding="utf-8"))
    stem = Path(a.out or ROOT / "out" / sheet["composition"]).resolve()
    stem.parent.mkdir(parents=True, exist_ok=True)
    work = ROOT / "out" / ".real-sfx"
    work.mkdir(parents=True, exist_ok=True)

    manifest, rows = write_catalog()
    print(f"library: {len(rows)} commercial-use sounds in {LIB.relative_to(ROOT)} (catalog.json)")
    env = real_sfx_env(work)
    run([sys.executable, SKILL / "scripts" / "build_index.py", "--quick"], env=env, cwd=SKILL)
    roles = roles_in_index(work)

    kept, dropped, events = plan_events(sheet, roles)
    for d in dropped:
        print(f"thinned: {d['moment']} at frame {d['frame']} ({d['why']})")
    ev_path = work / f"{stem.name}_events.json"
    ev_path.write_text(json.dumps(events, indent=1), encoding="utf-8")
    cue_sheet = work / f"{stem.name}_cues.json"
    run([sys.executable, SKILL / "scripts" / "from_cues.py", ev_path, "--video", video, "--out", cue_sheet,
         "--ui", "library", "--no-retime", "--warp", "off", *kind_flags(roles)], env=env, cwd=SKILL)

    if not a.no_voice:
        # the voice owns the low end: impacts keep their body, their sub (under IMPACT_HP Hz) goes, so the voice
        # stays clear and the mix does not turn muddy (Real SFX's critique measures this as "low_end")
        cs = json.loads(cue_sheet.read_text(encoding="utf-8"))
        for c in cs["cues"]:
            if (c.get("pick") or {}).get("role") == "hit" and not c.get("highpass"):
                c["highpass"] = IMPACT_HP
        cue_sheet.write_text(json.dumps(cs, indent=1, ensure_ascii=False), encoding="utf-8")

    mix_stem = work / stem.name
    base = [sys.executable, SKILL / "scripts" / "mix.py", cue_sheet, "--out", f"{mix_stem}.mp4"]
    if a.plan:
        run(base + (["--voice-safe"] if not a.no_voice else []) + ["--plan"], env=env, cwd=SKILL)
        return
    attempts = [("none", 0.0)] if a.no_voice else [x for x in ATTEMPTS if a.voice_depth != "deep" or x[0] == "deep"]
    if a.voice_depth == "light":
        attempts = [("light", 0.0)] + attempts
    tried = []
    for depth, trim in attempts:
        mix = base + ([] if depth == "none" else ["--voice-safe", "--voice-depth", depth])
        if trim:
            mix += ["--sfx-trim-db", f"{trim:g}"]
        run(mix, env=env, cwd=SKILL)
        deliver(mix_stem, stem)
        resolved, cues, checks = check_result(stem, video, kept, sheet["fps"])
        tried.append({"voice_depth": depth, "sfx_trim_db": trim, "voice_ok": checks["voice_protection"]["ok"]})
        if checks["voice_protection"]["ok"] or a.no_voice:
            break
        print(f"effects too close to the voice at {checks['voice_protection']['windows_too_close_to_voice']} s: "
              "ducking deeper", flush=True)

    r = subprocess.run([sys.executable, SKILL / "scripts" / "critique.py", f"{mix_stem}_resolved_cues.json",
                        f"{mix_stem}_sfx_track.wav"], capture_output=True, text=True, encoding="utf-8",
                       errors="replace", env=env, cwd=SKILL)
    Path(f"{stem}_critique.txt").write_text(r.stdout + r.stderr, encoding="utf-8")
    write_credits(stem, cues, manifest)
    report = {"composition": sheet["composition"], "fps": sheet["fps"], "video_in": str(video),
              "moments": len(sheet["cues"]), "placed": len(cues), "thinned": dropped, "mix_attempts": tried,
              "checks": checks, "all_ok": all(c["ok"] for c in checks.values()),
              "files": {"mp4": f"{stem}.mp4", "sfx_wav": f"{stem}_sfx.wav", "credits": f"{stem}_credits.md",
                        "cue_report": f"{stem}_cue_report.md", "critique": f"{stem}_critique.txt"}}
    Path(f"{stem}_report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for k, v in checks.items():
        print(f"{'PASS' if v['ok'] else 'FAIL'}  {k}: " + ", ".join(f"{x}={y}" for x, y in v.items() if x != "ok"))
    print(f"-> {stem}.mp4\n-> {stem}_sfx.wav\n-> {stem}_credits.md")
    sys.exit(0 if report["all_ok"] else 1)


if __name__ == "__main__":
    main()
