"""Sculpts the smooth studio hand (signed distance field -> mesh) in 7 steps from open to closed.
usage: python3 scripts/sculpt-hand.py   -> public/cinema360/hand.bin + src/cinema360/hand.json   (needs numpy, scipy, scikit-image)"""
import json
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes

V = .026
x, y, z = [np.arange(a, b, V, dtype=np.float32) for a, b in ((-.95, .85), (-2.1, 2.05), (-.45, 1.35))]
G = np.stack(np.meshgrid(x, y, z, indexing="ij"), -1)


def cap(a, b, ra, rb):
    a, b = np.float32(a), np.float32(b)
    ab = b - a
    t = np.clip(((G - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(G - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)


def box(c, h, r):
    q = np.abs(G - np.float32(c)) - np.float32(h) + r
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r


def blend(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def finger(root, side, lens, rad, curl):
    """Three joints that bend towards +z."""
    d, p, a = None, np.float32(root), 0.
    for i, (L, c) in enumerate(zip(lens, (curl * 1.05 + .1, curl * 1.35 + .12, curl * .95 + .08))):
        a += c
        q = p + L * np.float32([side * np.cos(a), np.cos(a), np.sin(a)])
        s = cap(p, q, rad * (1 - .07 * i), rad * (.95 - .09 * i))
        d = s if d is None else blend(s, d, .05)
        p = q
    return d


def hand(c):
    d = box((0, .02, 0), (.4, .46, .17), .16)
    d = blend(d, cap((-.26, -.28, .08), (-.34, .08, .13), .2, .15), .16)   # ball of the thumb
    d = blend(d, cap((.2, -.3, .06), (.24, .2, .06), .16, .13), .12)
    d = blend(d, cap((0, -.45, 0), (0, -1.15, -.02), .27, .25), .22)       # wrist
    for (rx, ry, side, lens, rad), k in zip((
        (-.3, .42, -.1, (.44, .28, .21), .118), (-.1, .48, -.03, (.48, .32, .23), .122),
        (.1, .45, .04, (.45, .3, .22), .117), (.29, .36, .13, (.35, .22, .18), .1)), (1, 1.04, 1.08, 1.12)):
        d = blend(d, finger((rx, ry, 0), side, lens, rad, c * k), .07)
    w = .35 + .65 * c
    a, b = np.float32((-.33, -.12, .1)), np.float32((-.62 + .16 * c, .14 + .05 * c, .2 + .28 * c))
    e = b + np.float32((-.14 + .3 * w, .27, .08 + .17 * c)); g = e + np.float32((-.02 + .2 * w, .22, .03 + .08 * c))
    d = blend(d, blend(blend(cap(a, b, .17, .135), cap(b, e, .135, .12), .05), cap(e, g, .118, .1), .05), .1)
    return d


out, meta = b"", []
for s in range(7):
    field = gaussian_filter(hand(s / 6), 1.5)   # rounds the creases between the fingers
    v, f, _, _ = marching_cubes(field, 0)
    # normals come from the field itself, so lacquer reflections stay clean
    n = np.stack([map_coordinates(g, v.T, order=1) for g in np.gradient(field)], -1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    v = v * V + np.float32((x[0], y[0], z[0]))
    if np.einsum("ij,ij->", v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])) < 0:
        f = f[:, ::-1]                           # faces must look outwards
    assert len(v) < 65536
    q = np.round(v * 8000).astype("<i2")
    meta.append(dict(at=len(out), v=len(q), i=f.size))
    for part in (q.tobytes(), np.round(n * 32000).astype("<i2").tobytes(), f.astype("<u2").tobytes()):
        out += part + b"\0" * (-len(part) % 4)
open("public/cinema360/hand.bin", "wb").write(out)
json.dump(meta, open("src/cinema360/hand.json", "w"))
print(meta, len(out))
