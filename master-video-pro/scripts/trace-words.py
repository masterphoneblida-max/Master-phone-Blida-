"""Word pictures (scripts/render-words.mjs) -> outlines for 3D extrusion, plus the shop logo from an earlier film.
w, h: size of the word, y: its centre above the line, all in em.
usage: trace-words.py WORDS_DIR OUT.json [OLD.json]
With OLD.json every word keeps the width it had there, so a film can change its typeface without changing its layout."""
import json, os, sys
import cv2, numpy as np

src, out = sys.argv[1:3]
logo = json.load(open("src/monolith/shapes.json"))
res = {k: logo[k] for k in ("logo", "logo-master", "logo-blida")}
for n in sorted(os.listdir(src)):
    img = cv2.GaussianBlur(cv2.imread(f"{src}/{n}", 0), (0, 0), 1.2)
    cs, hs = cv2.findContours((img > 127).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    groups = {}
    for i, c in enumerate(cs):
        p = cv2.approxPolyDP(c, .8, True)[:, 0].astype(float)
        if cv2.contourArea(c) < 60 or len(p) < 3:
            continue
        top = hs[0][i][3]
        g = groups.setdefault(i if top < 0 else top, {"o": None, "h": []})
        if top < 0: g["o"] = p
        else: g["h"].append(p)
    groups = [g for g in groups.values() if g["o"] is not None]
    pts = np.vstack([g["o"] for g in groups]); lo, hi = pts.min(0), pts.max(0); c = (lo + hi) / 2
    f = lambda p: [[round(float(x - c[0]) / 400, 4), round(float(c[1] - y) / 400, 4)] for x, y in p]
    res[n[:-4]] = {"w": round(float(hi[0] - lo[0]) / 400, 4), "h": round(float(hi[1] - lo[1]) / 400, 4), "y": round(float(450 - c[1]) / 400, 4),
                   "s": [{"o": f(g["o"]), "h": [f(h) for h in g["h"]]} for g in groups]}
if len(sys.argv) > 3:
    old = json.load(open(sys.argv[3]))
    for k, v in res.items():
        if k.startswith("logo") or k not in old: continue
        m = min(old[k]["w"] / v["w"], 1.12 * old[k]["h"] / v["h"])
        v["w"], v["h"], v["y"] = (round(v[n] * m, 4) for n in "why")
        for g in v["s"]:
            g["o"] = [[round(a * m, 4), round(b * m, 4)] for a, b in g["o"]]
            g["h"] = [[[round(a * m, 4), round(b * m, 4)] for a, b in h] for h in g["h"]]
json.dump(res, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
print({k: (v["w"], v["h"]) for k, v in res.items()})
