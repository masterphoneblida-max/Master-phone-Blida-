"""Turns Arabic words and the shop logo into outlines for 3D extrusion.

usage: trace-shapes.py WORDS_DIR LOGO_VIDEO OUT.json   (needs numpy, OpenCV, FFmpeg)
WORDS_DIR holds white-on-black PNGs made by scripts/render-words.mjs.
"""
import json, os, subprocess, sys, tempfile
import cv2, numpy as np

src, logo, out = sys.argv[1:4]


def trace(img, eps, flip=True):
    img = cv2.GaussianBlur(img, (0, 0), 1.2)
    _, m = cv2.threshold(img, 127, 255, cv2.THRESH_BINARY)
    cs, hs = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    shapes = {}
    for i, c in enumerate(cs):
        if cv2.contourArea(c) < 60:
            continue
        p = cv2.approxPolyDP(c, eps, True)[:, 0].astype(float)
        if len(p) < 3:
            continue
        parent = hs[0][i][3]
        shapes.setdefault(i if parent < 0 else parent, {"o": None, "h": []})
        if parent < 0:
            shapes[i]["o"] = p
        else:
            shapes[parent]["h"].append(p)
    return [s for s in shapes.values() if s["o"] is not None]


def pack(shapes, height):
    pts = np.vstack([s["o"] for s in shapes])
    lo, hi = pts.min(0), pts.max(0)
    k = height / (hi[1] - lo[1]) if height > 0 else -height
    c = (lo + hi) / 2
    f = lambda p: [[round(float(x - c[0]) * k, 4), round(float(c[1] - y) * k, 4)] for x, y in p]
    return {
        "w": round(float(hi[0] - lo[0]) * k, 4),
        "h": round(float(hi[1] - lo[1]) * k, 4),
        "s": [{"o": f(s["o"]), "h": [f(h) for h in s["h"]]} for s in shapes],
    }


res = {}
for n in sorted(os.listdir(src)):
    # one em (400 px) is one unit, so words keep their relative size
    res[n[:-4]] = pack(trace(cv2.imread(f"{src}/{n}", 0), 1.0), -1 / 400)

with tempfile.TemporaryDirectory() as d:
    subprocess.run(["ffmpeg", "-v", "error", "-ss", "6", "-i", logo, "-frames:v", "1", f"{d}/6.png"], check=True)
    art = cv2.imread(f"{d}/6.png")
up = lambda a: cv2.resize(a, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
b, g, r = [c.astype(int) for c in cv2.split(up(art[500:850, 320:725]))]
red = ((r > 105) & (r - g > 70)).astype(np.uint8) * 255
n, lab, st, _ = cv2.connectedComponentsWithStats(red)
for k in range(1, n):  # drops the glowing rims of the phones behind the S
    if st[k][4] < 12000:
        red[lab == k] = 0
res["logo"] = pack(trace(red, 2.2), 1)
grey = cv2.cvtColor(art, cv2.COLOR_BGR2GRAY)
res["logo-master"] = pack(trace(up(grey[852:928, 205:872]), 1.4), 1)
res["logo-blida"] = pack(trace(up(grey[935:978, 418:666]), 1.4), 1)
json.dump(res, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
for k, v in res.items():
    print(k, v["w"], v["h"], len(v["s"]), sum(len(s["o"]) for s in v["s"]))
