import { Easing, interpolate } from "remotion";
import { BOARD, byeFrom, STATIONS } from "./timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const BEFORE = 8;
const AFTER = 12;
const SPAN = BEFORE + AFTER;
const ease = Easing.bezier(0.7, 0, 0.2, 1);

export type View = {
  x: number;
  y: number;
  zoom: number;
  rx: number;
  ry: number;
  rz: number;
  /** 0..1: how closed the iris is during a "dive". */
  iris: number;
};

const centre = (i: number) => ({
  x: STATIONS[i].x + 540,
  y: STATIONS[i].y + 960,
});

const at = (frame: number): View => {
  // Final pull-back: the whole board in one picture.
  const out = interpolate(frame, [byeFrom - 8, byeFrom + 34], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.65, 0, 0.15, 1),
  });
  let i = 0;
  while (i + 1 < STATIONS.length && frame >= STATIONS[i + 1].from - BEFORE) i++;
  const here = centre(i);
  const since = frame - (STATIONS[i].from - BEFORE);
  const drift = 1 + Math.min(since, 300) * 0.00022;
  const view: View = {
    ...here,
    zoom: drift,
    rx: Math.sin(frame / 41) * 1.2,
    ry: Math.sin(frame / 53) * 1.8,
    rz: 0,
    iris: 0,
  };
  if (i === 0) {
    view.zoom *= interpolate(frame, [0, 12], [2.1, 1], {
      ...clamp,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else if (since < SPAN) {
    const prev = centre(i - 1);
    const t = since / SPAN;
    if (STATIONS[i].move === "pan") {
      const p = ease(t);
      const arc = Math.sin(Math.PI * p);
      const dx = Math.sign(here.x - prev.x);
      const dy = Math.sign(here.y - prev.y);
      view.x = prev.x + (here.x - prev.x) * p;
      view.y = prev.y + (here.y - prev.y) * p;
      view.zoom = drift * (1 - 0.42 * arc);
      view.ry += -dx * 26 * arc;
      view.rx += dy * 20 * arc;
      view.rz = dx * 3 * arc;
    } else if (t < 0.45) {
      const p = Easing.in(Easing.cubic)(t / 0.45);
      view.x = prev.x;
      view.y = prev.y;
      view.zoom = 1.05 + p * 5;
      view.rz = p * 14;
      view.iris = p;
    } else {
      const p = Easing.out(Easing.cubic)((t - 0.45) / 0.55);
      view.zoom = drift * (0.3 + 0.7 * p);
      view.rz = (1 - p) * -14;
      view.iris = 1 - p;
    }
  }
  if (out > 0) {
    view.x += (BOARD.width / 2 - 210 - view.x) * out;
    view.y += (BOARD.height / 2 + 1150 - view.y) * out;
    const far = 0.15 + (frame - byeFrom) * 0.00006;
    view.zoom = Math.exp(Math.log(view.zoom) * (1 - out) + Math.log(far) * out);
    view.ry += Math.sin(Math.PI * out) * 16;
  }
  return view;
};

export const cameraAt = (frame: number) => {
  const v = at(frame);
  const a = at(frame - 0.5);
  const b = at(frame + 0.5);
  // Screen-space speed drives directional motion blur (half-frame shutter).
  const speed = (d: number) => Math.min(46, Math.abs(d) * v.zoom * 0.16);
  const jump = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 900;
  return {
    ...v,
    blurX: jump ? 0 : speed(b.x - a.x),
    blurY: jump ? 0 : speed(b.y - a.y),
    blurZ: v.iris > 0 ? v.iris * 14 : 0,
  };
};
