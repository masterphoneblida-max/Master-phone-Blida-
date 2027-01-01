import { Easing, interpolate } from "remotion";
import { at, STOPS, talkFrames } from "./timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const BEFORE = 11;
const AFTER = 9;
const ease = Easing.bezier(0.72, 0, 0.18, 1);
const DIST = 9;
const DROP = -0.6;

export type View = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  fov: number;
  /** 0..1 while flying between two sets. */
  fly: number;
};

/** Short punch-ins on the words that matter: [frame, strength]. */
const PUNCH: [number, number][] = [
  [at(9.31), 1],
  [at(1.28), 0.6],
  [at(12.01), 0.5],
  [at(16.81), 0.7],
  [at(17.7), 0.6],
  [at(29.39), 0.7],
  [at(43.1) + 4, 1],
  [at(45.6), 0.5],
  [at(49.04), 0.6],
  [at(68.86), 0.9],
  [at(86.43), 0.7],
  [at(102.14), 0.6],
  [talkFrames + 50, 1],
];

const raw = (f: number): View => {
  let i = 0;
  while (i + 1 < STOPS.length && f >= STOPS[i + 1].from - BEFORE) i++;
  const here = STOPS[i].pos;
  const since = f - (STOPS[i].from - BEFORE);
  const next = STOPS[i + 1]?.from ?? f + 200;
  const inside = interpolate(f, [STOPS[i].from, next], [0, 1], clamp);
  const punch = PUNCH.reduce(
    (n, [p, k]) => n + (f >= p ? k * Math.exp(-(f - p) / 7) : 0),
    0,
  );
  const v: View = {
    x: here[0] + Math.sin(f / 47) * 0.16,
    y: here[1] + DROP + Math.sin(f / 61) * 0.1,
    z: here[2] + DIST - inside * 0.7 - punch * 0.55,
    rx: 0,
    ry: Math.sin(f / 47) * 0.018,
    rz: Math.sin(f / 71) * 0.008,
    fov: 50,
    fly: 0,
  };
  if (i > 0 && since < BEFORE + AFTER) {
    const t = since / (BEFORE + AFTER);
    const p = ease(t);
    const arc = Math.sin(Math.PI * p);
    const a = STOPS[i - 1].pos;
    const d = [here[0] - a[0], here[1] - a[1], here[2] - a[2]];
    v.x -= d[0] * (1 - p);
    v.y -= d[1] * (1 - p);
    v.z -= d[2] * (1 - p) - 0;
    v.ry += -Math.sign(Math.round(d[0])) * 0.42 * arc;
    v.rx += Math.sign(Math.round(d[1])) * 0.36 * arc;
    v.rz += (d[0] ? -Math.sign(d[0]) * 0.1 : i % 2 ? 0.22 : -0.22) * arc;
    v.fov += 24 * arc;
    v.fly = arc;
  }
  // Hook: already moving on the very first frame.
  v.z += interpolate(f, [0, 13], [-4.6, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  v.rz += interpolate(f, [0, 13], [-0.3, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return v;
};

export const cameraAt = (f: number) => {
  const v = raw(f);
  const a = raw(f - 0.5);
  const b = raw(f + 0.5);
  const soft = (n: number) => Math.min(30, Math.max(0, n - 1));
  return {
    ...v,
    blurX: soft(Math.abs(b.x - a.x) * 11 + Math.abs(b.ry - a.ry) * 90),
    blurY: soft(Math.abs(b.y - a.y) * 11 + Math.abs(b.rx - a.rx) * 90),
    blurZ: soft(Math.abs(b.z - a.z) * 2.2) * 0.5,
  };
};
