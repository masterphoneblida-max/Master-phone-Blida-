"""Paper textures, customer cut-outs and product textures for the Reseau film.

usage: reseau-assets.py WORK_DIR   (matted frames in WORK_DIR/mA..mD, stills f112.2.png and f95.5.png)
"""
import os, sys
import cv2, numpy as np

W, O = sys.argv[1], "public/reseau"
rng = np.random.default_rng(4)
H = (1920, 1080)
noise = lambda s, sh=H: cv2.GaussianBlur(rng.standard_normal(sh).astype(np.float32), (0, 0), s)
norm = lambda a: (a - a.mean()) / a.std()
# paper: fibres and tooth, to be multiplied over a colour
p = 244 + norm(noise(.8)) * 3.2 + norm(noise(6)) * 1.6 + norm(noise(90)) * 2.2
cv2.imwrite(f"{O}/paper.jpg", np.clip(p, 0, 255).astype(np.uint8), [1, 88])
# creased sheet: light falling on random folds
h = np.zeros(H, np.float32); y, x = np.mgrid[0:H[0], 0:H[1]].astype(np.float32)
for _ in range(34):
    a, d = rng.uniform(0, np.pi), rng.uniform(-300, 1900)
    h += np.abs(x * np.cos(a) + y * np.sin(a) - d) * rng.uniform(-.5, .5)
gx, gy = cv2.Sobel(cv2.GaussianBlur(h, (0, 0), 2.2), 5, 1, 0), cv2.Sobel(cv2.GaussianBlur(h, (0, 0), 2.2), 5, 0, 1)
c = 226 + norm(gx * .7 + gy) * 11 + norm(noise(.8)) * 3
cv2.imwrite(f"{O}/crease.jpg", np.clip(c, 0, 255).astype(np.uint8), [1, 88])
# torn edge: body below an irregular line, with a pale fibre rim
for i in range(2):
    w, t = 1400, 260
    n = norm(noise(38, (1, w))[0]) * 20 + norm(noise(7, (1, w))[0]) * 7 + norm(noise(1.6, (1, w))[0]) * 3
    n2 = n + 16 + np.abs(norm(noise(11, (1, w))[0])) * 9
    yy = np.arange(t)[:, None]
    body, rim = np.clip(yy - 90 - n2, 0, 1), np.clip(yy - 90 - n, 0, 1)
    cv2.imwrite(f"{O}/torn-rim{i}.png", np.dstack([np.full((t, w, 3), 250.), rim * 255]).astype(np.uint8))
    cv2.imwrite(f"{O}/torn-body{i}.png", np.dstack([np.full((t, w, 3), 255.), body * 255]).astype(np.uint8))
# customer: largest matte part, graded black and white, with a cut-paper border
for d in "ABCD":
    os.makedirs(f"{O}/{d}", exist_ok=True)
    for i, f in enumerate(sorted(os.listdir(f"{W}/m{d}"))):
        q = cv2.imread(f"{W}/m{d}/{f}", -1)[:980]
        a = q[..., 3].copy()
        k, l, st, _ = cv2.connectedComponentsWithStats((a > 110).astype(np.uint8))
        keep = cv2.dilate((l == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((5, 5)))
        a = (a * keep).astype(np.float32) / 255
        pad = 24
        q = cv2.copyMakeBorder(q[..., :3], pad, 0, pad, pad, cv2.BORDER_CONSTANT); a = cv2.copyMakeBorder(a, pad, 0, pad, pad, cv2.BORDER_CONSTANT)
        g = cv2.cvtColor(q, cv2.COLOR_BGR2GRAY).astype(np.float32)
        g = np.clip((g - 24) * 1.22, 0, 255); g += (g - cv2.GaussianBlur(g, (0, 0), 3)) * .5
        b = np.clip(cv2.GaussianBlur(cv2.dilate((a > .5).astype(np.float32), cv2.getStructuringElement(2, (19, 19))), (0, 0), 2.2) * 3 - 1, 0, 1)
        rgb = np.clip(g, 0, 255)[..., None] * a[..., None] + 255 * (1 - a[..., None])
        cv2.imwrite(f"{O}/{d}/{i:03d}.png", np.dstack([rgb.repeat(3, 2), np.maximum(a, b) * 255]).astype(np.uint8))
# Galaxy A27 back: real camera and outline; shop reflections and the serial label are cleaned away
def warp(f, q, w, hh):
    M = cv2.getPerspectiveTransform(np.float32(q) * 1.5, np.float32([[0, 0], [w, 0], [w, hh], [0, hh]]))
    return cv2.warpPerspective(cv2.imread(f"{W}/{f}"), M, (w, hh), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
a = warp("f112.2.png", [(90, 368), (280, 344), (362, 716), (0, 770)], 760, 1600).astype(np.float32)
yy, xx = np.mgrid[0:1600, 0:760] / np.array([1600, 760])[:, None, None]
body = np.array([72., 52, 47]) * (1.25 - .55 * yy)[..., None] + np.array([46., 34, 28]) * np.clip(1 - np.abs(xx + yy * .5 - .82) / .28, 0, 1)[..., None] ** 2
m = np.zeros((1600, 760), np.float32)
cv2.line(m, (157, 138), (157, 420), 1, 190); cv2.circle(m, (305, 222), 26, 1, -1)
m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]
cv2.imwrite(f"{O}/a27.png", np.clip(a * m + body * (1 - m), 0, 255).astype(np.uint8))
# HONOR 600 Lite box, lid and front
top = warp("f95.5.png", [(74, 320), (272, 279), (536, 547), (87, 692)], 800, 1600).astype(np.float32)
front = warp("f95.5.png", [(87, 692), (536, 547), (598, 690), (165, 825)], 800, 470).astype(np.float32)
white = lambda t: np.clip(t * (238 / np.percentile(t.reshape(-1, 3), 70, axis=0)), 0, 255)
lid = cv2.resize(white(top)[28:1578, 16:780], (800, 1600), interpolation=cv2.INTER_CUBIC)
lid += (lid - cv2.GaussianBlur(lid, (0, 0), 3)) * .9
cv2.imwrite(f"{O}/lid.png", np.clip(lid, 0, 255).astype(np.uint8))
# only the printed name is kept on the front; the card around it is redrawn clean
w = front[205:310, 205:520]; ink = np.clip((cv2.GaussianBlur(w, (0, 0), 24).mean(2) - w.mean(2) - 8) / 60, 0, 1)
card = np.full((470, 800), 0, np.float32); iw = cv2.resize(ink, (472, 158), interpolation=cv2.INTER_CUBIC); card[150:308, 164:636] = iw
base = np.linspace(236, 218, 470)[:, None, None] * np.ones((1, 800, 3))
cv2.imwrite(f"{O}/front.png", np.clip(base * (1 - .72 * card[..., None]), 0, 255).astype(np.uint8))
# the shop's logo disc, straight from its logo video
L = cv2.imread(f"{W}/L6.png"); r = 424
yy, xx = np.mgrid[-r:r, -r:r]; al = np.clip(r - 1 - np.hypot(xx, yy), 0, 1) * 255
c = L[704 - r:704 + r, 535 - r:535 + r]
cv2.imwrite(f"{O}/logo.png", cv2.resize(np.dstack([c, al.astype(np.uint8)]), (1000, 1000), interpolation=cv2.INTER_CUBIC))
