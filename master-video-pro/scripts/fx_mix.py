"""Shared helper: lays effects on cues and ducks them under a voice track."""
import json, subprocess
import numpy as np

SR, FPS = 48000, 30


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def timeline(name):
    """Returns at(source second) -> frame, start(chapter) -> frame, talk length."""
    edl = json.load(open(f"src/{name}/edl.json"))

    def at(t):
        for c in edl:
            if c["src"] - 0.05 <= t <= c["src"] + c["frames"] / FPS:
                return c["from"] + (t - c["src"]) * FPS
        raise ValueError(f"{t} was cut out")

    return at, lambda ch: next(c["from"] for c in edl if c["chapter"] == ch), edl[-1]["from"] + edl[-1]["frames"]


def attack(c):
    """Second at which a sound is first close to its loudest: what should hit the frame."""
    e = np.abs(c).max(1)
    e = np.convolve(e, np.ones(480) / 480, "same")
    return float(np.argmax(e > e.max() * .7)) / SR


def mix(folder, voice_path, cues, total, out, duck_db=9, voice_gain=.86):
    """cues: (file, frame, gain[, max seconds[, skip seconds]])"""
    n = total * SR // FPS
    bed, clips = np.zeros((n, 2), np.float32), {}
    for name, f, g, *opt in cues:
        length, skip = (opt + [None, 0])[:2] if len(opt) < 2 else opt
        if name not in clips:
            clips[name] = load(f"public/sfx/{name[6:]}.wav" if name.startswith("synth/") else f"{folder}/{name}.wav")
        c = clips[name][int((skip or 0) * SR):]
        if length:
            c = c[: int(length * SR)].copy()
            k = min(len(c), int(.12 * SR))
            c[-k:] *= np.linspace(1, 0, k)[:, None]
        c = c / np.abs(c).max()
        i = round((f / FPS - attack(c)) * SR)
        if i < 0:
            c, i = c[-i:], 0
        c = c[: n - i]
        bed[i : i + len(c)] += c * g
    voice = load(voice_path)
    voice = np.pad(voice, ((0, max(0, n - len(voice))), (0, 0)))[:n]
    step = SR // 200
    env = np.abs(voice).max(1)[: n // step * step].reshape(-1, step).max(1)
    loud = np.percentile(env[env > .02], 70)
    duck, y = np.zeros_like(env), 0.0
    for k, e in enumerate(np.minimum(1, env / loud)):
        y += (e - y) * (.45 if e > y else .035)
        duck[k] = y
    gain = 10 ** (-duck_db * np.interp(np.arange(n), np.arange(len(duck)) * step, duck) / 20)
    bed *= gain[:, None] * .5 * np.clip((n - np.arange(n)) / (SR * .4), 0, 1)[:, None]
    full = np.tanh(bed * 1.05) + voice * voice_gain
    over = np.abs(full).max()
    full *= min(1, .84 / over)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "pcm_s16le", out], input=full.astype(np.float32).tobytes(), check=True)
    print(len(cues), "cues,", round(n / SR, 2), "s, raw peak", round(float(over), 2))
