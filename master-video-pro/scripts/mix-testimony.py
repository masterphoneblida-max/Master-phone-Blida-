"""Lays the sound effects of the Testimony film on one track, ducked under the voice.

usage: mix-testimony.py   (from master-video-pro; needs numpy and FFmpeg)
Effects live in public/testimony/sfx (library files, not committed); public/sfx holds the synth ones.
Writes public/testimony/fx.wav.
"""
import json, subprocess
import numpy as np

SR, FPS, D = 48000, 30, "public/testimony"
edl = json.load(open("src/testimony/edl.json"))
TALK = edl[-1]["from"] + edl[-1]["frames"]
TOTAL = TALK + 225


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def at(t):
    """Source second -> frame in the edit."""
    c = min(edl, key=lambda c: 0 if c["src"] - 0.02 <= t <= c["src"] + c["frames"] / FPS else 9 + abs(t - c["src"]))
    return c["from"] + (t - c["src"]) * FPS


def start(ch):
    return next(c["from"] for c in edl if c["chapter"] == ch)


# second inside each file that has to land on the picture's frame
POINT = {"arrow": .12, "boom": 1.2, "door": .2, "glitch": .17, "riser": .84, "shutter": .05, "thump": .16, "whoosh-bend": .3, "whoosh-deep": .55, "whoosh-metal": .33, "whoosh-tick": .24}
cues = []
add = lambda f, *xs: cues.extend((f, n, g) for n, g in xs)

add(0, ("tom", .8), ("synth/hit", .9), ("ring", .25), ("glitch", .25))
kinds = ["whoosh-bend", "whoosh-tick", "whoosh-metal", "whoosh-bend", "whoosh-tick"]
order = list(dict.fromkeys(c["chapter"] for c in edl))
for i, ch in enumerate(order[1:]):
    add(start(ch) - 1, (kinds[i % 5], .42), ("whoosh-deep", .4))
add(at(9.31) + 2, ("thump", .6), ("ring", .2))
add(at(1.28) + 2, ("tom", .5), ("door", .5))
add(at(4.3), ("inflate", .3))
add(at(4.6), ("bubble", .55))
add(start("shop") + 9, ("thump", .7))
add(at(12.01), ("inflate", .5))
add(at(12.5), ("door", .8))
add(start("opinion") + 8, ("shutter", .6))
add(at(16.81) + 1, ("inflate", .5), ("thump", .35))
add(at(17.7) + 1, ("bubble", .6), ("thump", .35))
add(at(21.21), ("click", .4))
add(at(21.61) + 1, ("tom", .5), ("shutter", .4))
add(at(22.23) + 2, ("whoosh-bend", .4))
add(at(22.5), ("click", .4))
add(at(22.9) + 1, ("tom", .5), ("shutter", .4))
for k in range(0, 52, 6):  # the compass needle ticks while it searches
    add(start("advice") + 6 + k, ("synth/pop", .16))
add(at(29.39), ("click", .7), ("ring", .35), ("thump", .5))
add(at(42.2), ("whoosh-metal", .22))
add(at(43.1) + 4, ("arrow", .95), ("thump", .8))
add(at(44.52), ("click", .45)); add(at(45.16), ("click", .45))
add(at(45.6) + 8, ("thump", .6), ("whoosh-deep", .3))
add(at(48.34) + 4, ("thump", .55), ("bubble", .35))
add(at(49.04) + 4, ("thump", .55), ("bubble", .35))
add(at(50.42) + 9, ("whoosh-deep", .6), ("whoosh-bend", .35))
add(at(50.86) + 9, ("tom", .6), ("ring", .35))
add(start("value") + 8, ("shutter", .6))
add(at(68.4), ("glitch", .3))
add(at(68.86) + 2, ("tom", .6), ("synth/hit", .4), ("ring", .25))
add(start("thanks") + 2, ("click", .7))
add(at(86.43) + 2, ("tom", .5), ("ring", .2))
add(at(98.76), ("bubble", .5))
add(at(101.68), ("inflate", .4))
add(at(102.14), ("synth/ding", .2))
add(TALK - 1, ("whoosh-deep", .6), ("whoosh-metal", .35))
add(TALK + 49, ("riser", .55))
add(TALK + 50, ("boom", .85), ("synth/hit", 1), ("tom", .8), ("ring", .5))
add(TALK + 68, ("whoosh-metal", .2))
add(TALK + 72, ("click", .5), ("thump", .4)); add(TALK + 84, ("click", .4))
add(TALK + 112, ("synth/ding", .35), ("whoosh-tick", .25))
add(TALK + 103, ("whoosh-tick", .3)); add(TALK + 119, ("thump", .6), ("tom", .35))

n = TOTAL * SR // FPS
bed = np.zeros((n, 2), np.float32)
clips = {}
for f, name, g in cues:
    if name not in clips:
        c = load(f"public/sfx/{name[6:]}.wav" if name.startswith("synth/") else f"{D}/sfx/{name}.wav")
        clips[name] = c / np.abs(c).max()
    c = clips[name]
    i = round((f / FPS - POINT.get(name, 0)) * SR)
    if i < 0:
        c, i = c[-i:], 0
    c = c[: n - i]
    bed[i : i + len(c)] += c * g

# Air: dark filtered noise that swells at the end, so the film never goes dead silent.
rng = np.random.default_rng(7)
spec = np.fft.rfft(rng.standard_normal((n, 2)), axis=0)
hz = np.fft.rfftfreq(n, 1 / SR)[:, None]
air = np.fft.irfft(spec / (1 + (hz / 110) ** 2) * (hz > 28), n, axis=0)
t = np.arange(n) / SR
swell = np.interp(t, [0, TALK / FPS, TALK / FPS + 1.6, TOTAL / FPS - 1.5, TOTAL / FPS], [.35, .45, 1, .7, 0])
bed += (air / np.abs(air).max() * swell[:, None] * .09).astype(np.float32)

# Ducking: the louder the voice, the lower the effects (fast down, slow up).
voice = np.abs(load(f"{D}/voice.wav")).max(1)
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
step = SR // 200
env = voice[: n // step * step].reshape(-1, step).max(1)
loud = np.percentile(env[env > .02], 70)
duck, y = np.zeros_like(env), 0.0
for k, e in enumerate(np.minimum(1, env / loud)):
    y += (e - y) * (.45 if e > y else .035)
    duck[k] = y
gain = 10 ** (-10 * np.interp(np.arange(n), np.arange(len(duck)) * step, duck) / 20)
bed *= gain[:, None] * .5
fade = np.clip((n - np.arange(n)) / (SR * .5), 0, 1)
bed = np.tanh(bed * fade[:, None])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "pcm_s16le", f"{D}/fx.wav"], input=bed.astype(np.float32).tobytes(), check=True)
print(len(cues), "cues", round(n / SR, 2), "s, peak", round(float(np.abs(bed).max()), 2), "voice level", round(float(loud), 2))
