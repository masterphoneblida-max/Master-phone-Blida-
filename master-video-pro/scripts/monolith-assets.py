"""Honor 200 Pro back textures from one clean video frame.
usage: monolith-assets.py FRAME.png   (576x1024 frame without captions)"""
import sys, cv2, numpy as np
src = cv2.imread(sys.argv[1])
W, H = 760, 1632
q = lambda *p: np.float32([[x / 2, y / 2 + 300] for x, y in p])
quad = q((616, 30), (1008, 70), (1166, 1058), (620, 1062))
big = cv2.resize(src, None, fx=4, fy=4, interpolation=cv2.INTER_LANCZOS4)
a = cv2.warpPerspective(big, cv2.getPerspectiveTransform(quad * 4, np.float32([[0, 0], [W, 0], [W, H], [0, H]])), (W, H), flags=cv2.INTER_AREA)
cv2.imwrite("public/monolith/raw.png", a)
# Studio version: real colour and wave engraving, without thumb, lens module or shop reflections.
f = a.astype(np.float32)
hole = np.zeros((H, W), np.uint8)
cv2.ellipse(hole, (250, 300), (190, 320), 0, 0, 360, 255, -1)
hole[:, :95] = 255; hole[:, 725:] = 255; hole[:22] = 255; hole[1600:] = 255
cv2.ellipse(hole, (100, 1540), (160, 130), 0, 0, 360, 255, -1)
hole[1020:1560, 110:172] = 255
k = (hole == 0).astype(np.float32)[..., None]
blur = lambda x, s: cv2.GaussianBlur(x, (0, 0), s).reshape(H, W, -1)
mid = np.median(f[hole == 0], axis=0)
# only the two engraved waves are taken from the photo; the shade around the lenses follows their curve
lines = np.zeros((H, W), np.uint8)
cv2.fillPoly(lines, [np.int32([[440, 560], [480, 700], [470, 900], [330, 1040], [185, 1085], [180, 1010], [110, 1005], [105, 960], [170, 830], [320, 690]])], 255)
cv2.fillPoly(lines, [np.int32([[240, 1340], [390, 1330], [400, 1450], [300, 1580], [240, 1560]])], 255)
wave = np.clip(f - blur(f, 8), -16, 34) * blur(lines.astype(np.float32) / 255, 14) * 1.3
shade = np.zeros((H, W), np.uint8)
cv2.fillPoly(shade, [np.int32([[0, 0], [460, 0], [462, 420], [430, 540], [320, 665], [160, 820], [95, 960], [90, H], [0, H]])], 255)
pad = cv2.copyMakeBorder(shade, 200, 200, 200, 200, cv2.BORDER_REPLICATE)
shade = ((cv2.GaussianBlur(pad, (0, 0), 38) > 127) * 255).astype(np.uint8)[200:-200, 200:-200]
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
base = mid * (1.05 - .1 * y / H + .05 * x / W)[..., None]
cyan = np.clip(base - blur(shade.astype(np.float32) / 255, 3) * 9 + wave, 0, 255).astype(np.uint8)
cv2.imwrite("public/monolith/_cyan.png", cyan)
g = lambda bgr: np.clip(np.array(bgr, np.float32) + np.linspace(5, -5, H)[:, None, None] + np.random.default_rng(1).normal(0, .8, (H, W, 1)), 0, 255).astype(np.uint8)
real = lambda x, y: np.median(src[y - 6:y + 6, x - 6:x + 6].reshape(-1, 3), axis=0)
print("cyan", mid, "grey", real(215, 560), "white", real(120, 640))
cv2.imwrite("public/monolith/_grey.png", np.broadcast_to(g(real(215, 560)), (H, W, 3)))
cv2.imwrite("public/monolith/_white.png", np.broadcast_to(g(real(120, 640)), (H, W, 3)))
