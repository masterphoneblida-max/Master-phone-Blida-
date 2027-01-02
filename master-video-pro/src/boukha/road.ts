import * as THREE from "three";
import { ease, lerp, type V3 } from "../cinema360/rig";
import { at } from "./timeline";

/** The road is the curve itself: climbs, stays high for ten minutes, falls. */
export const ROAD = new THREE.CatmullRomCurve3(
  (
    [
      [0, 0.05, -2.2],
      [0, 0.5, -5],
      [0, 3, -9.5],
      [0, 4.7, -13],
      [0, 5, -17],
      [0, 5.02, -22],
      [0, 5, -27],
      [0, 5, -31.4],
      [0, 4.55, -33.2],
      [0, 2.6, -35],
      [0, 0.9, -36.9],
      [0, 0.18, -39.6],
      [0, 0.06, -43],
    ] as V3[]
  ).map((p) => new THREE.Vector3(...p)),
);
/** How far along the road the little car is. */
export const progress = (f: number) =>
  Math.min(
    0.985,
    0.17 +
      lerp(0, 0.43, ease(f, at(25.1), at(27.1))) +
      lerp(0, 0.125, ease(f, at(26.4), at(27.8))) +
      lerp(0, 0.25, ease(f, at(27.75), at(28.7))),
  );
export const car = (f: number) => ROAD.getPointAt(progress(f));
