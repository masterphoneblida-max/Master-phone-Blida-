import type { CueSheet } from "../lib/cues";

/**
 * The demo's sound moments. The picture in SoundDesignDemo.tsx reads the same
 * frames, so the sound and the motion can never drift apart. Only type
 * imports here: Node reads this file directly (scripts/export-cues.mjs).
 */
export const FPS = 30;
export const DEMO_FRAMES = 300;

export const MOMENTS = {
  phoneIn: 12,
  camera: 54,
  spec1: 96,
  spec2: 114,
  spec3: 132,
  cut: 168,
  price: 186,
  badge: 222,
  offer: 246,
  out: 276,
} as const;

export const DEMO_CUES: CueSheet = {
  composition: "SoundDesignDemo",
  fps: FPS,
  durationInFrames: DEMO_FRAMES,
  cues: [
    { frame: MOMENTS.phoneIn, type: "move", len: 0.6, note: "phone slides in" },
    { frame: MOMENTS.camera, type: "camera", note: "camera module" },
    { frame: MOMENTS.spec1, type: "spec", note: "50 MP" },
    { frame: MOMENTS.spec2, type: "spec", note: "5600 mAh" },
    { frame: MOMENTS.spec3, type: "spec", note: "12 GB RAM" },
    { frame: MOMENTS.cut, type: "transition", note: "cut to price" },
    { frame: MOMENTS.price, type: "price", note: "price" },
    { frame: MOMENTS.badge, type: "pop", note: "warranty badge" },
    { frame: MOMENTS.offer, type: "info", note: "offer line" },
    { frame: MOMENTS.out, type: "move", len: 0.5, note: "logo out" },
  ],
};
