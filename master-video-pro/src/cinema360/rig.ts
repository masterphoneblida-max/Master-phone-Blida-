import * as THREE from "three";

export type V3 = [number, number, number];

/** One position of the camera. `focus` is the point that stays sharp. */
export type Key = {
  readonly f: number;
  readonly pos: V3;
  readonly look: V3;
  readonly fov?: number;
  readonly roll?: number;
  /** Radius of the iris in world units: 0 keeps everything sharp. */
  readonly iris?: number;
  readonly focus?: V3;
};
export type Shot = Required<Omit<Key, "f">>;

const full = (k: Key): number[] => [
  ...k.pos,
  ...k.look,
  k.fov ?? 46,
  k.roll ?? 0,
  k.iris ?? 0,
  ...(k.focus ?? k.look),
];

/**
 * One uninterrupted camera: a smooth curve through all keys of a take, so it
 * never stops at a key. A second take starts where the picture is covered
 * (inside a lens, behind steam), which hides the join.
 */
export const rig = (takes: readonly (readonly Key[])[]) => {
  const data = takes.map((keys) => {
    const v = keys.map(full);
    const slope = v.map((row, i) =>
      row.map((_, j) => {
        if (i === 0 || i === v.length - 1) {
          const a = i === 0 ? 0 : i - 1;
          return v.length === 1
            ? 0
            : (v[a + 1][j] - v[a][j]) / (keys[a + 1].f - keys[a].f);
        }
        const h0 = keys[i].f - keys[i - 1].f;
        const h1 = keys[i + 1].f - keys[i].f;
        const d0 = (v[i][j] - v[i - 1][j]) / h0;
        const d1 = (v[i + 1][j] - v[i][j]) / h1;
        return (d0 * h1 + d1 * h0) / (h0 + h1);
      }),
    );
    return { keys, v, slope };
  });
  const takeAt = (f: number) => {
    let i = 0;
    while (i + 1 < takes.length && f >= takes[i + 1][0].f) i++;
    return i;
  };
  return (f: number, sub = 0): Shot => {
    const n = takeAt(f);
    const { keys, v, slope } = data[n];
    const last = keys[keys.length - 1].f;
    const end = n + 1 < takes.length ? takes[n + 1][0].f - 0.001 : last;
    const t = Math.min(Math.max(f + sub, keys[0].f), Math.min(end, last));
    let i = 0;
    while (i + 2 < keys.length && t >= keys[i + 1].f) i++;
    const h = keys[i + 1].f - keys[i].f;
    const s = (t - keys[i].f) / h;
    const [a, b] = [v[i], v[i + 1]];
    const r = a.map(
      (p, j) =>
        p * (1 + 2 * s) * (1 - s) ** 2 +
        slope[i][j] * h * s * (1 - s) ** 2 +
        b[j] * s * s * (3 - 2 * s) +
        slope[i + 1][j] * h * s * s * (s - 1),
    );
    return {
      pos: [r[0], r[1], r[2]],
      look: [r[3], r[4], r[5]],
      fov: r[6],
      roll: r[7],
      iris: Math.max(0, r[8]),
      focus: [r[9], r[10], r[11]],
    };
  };
};

export const aim = (c: THREE.PerspectiveCamera, s: Shot) => {
  c.fov = s.fov;
  c.up.set(0, 1, 0);
  c.position.set(...s.pos);
  c.lookAt(...s.look);
  c.rotateZ(s.roll);
  c.updateProjectionMatrix();
  c.updateMatrixWorld(true);
};

/** Where a point of the world lands on the 1080x1920 picture: for labels that follow objects. */
export const track = (s: Shot, p: V3) => {
  const c = new THREE.PerspectiveCamera(s.fov, 1080 / 1920, 0.02, 400);
  aim(c, s);
  const q = new THREE.Vector3(...p).project(c);
  return {
    x: (q.x * 0.5 + 0.5) * 1080,
    y: (0.5 - q.y * 0.5) * 1920,
    seen: q.z < 1,
  };
};

/** 0 to 1 between two frames, soft at both ends. */
export const ease = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * t * (t * (6 * t - 15) + 10);
};
/** Arrives fast, goes a little too far, settles. Never stops dead. */
export const spring = (f: number, at: number, speed = 1, bounce = 1) => {
  const t = ((f - at) / 30) * speed;
  return t <= 0 ? 0 : 1 - Math.exp(-6.5 * t) * Math.cos(11 * t * bounce);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
