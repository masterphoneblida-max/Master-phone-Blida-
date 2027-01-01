/**
 * Sound moments of a montage, for the automatic sound design (Real SFX).
 *
 * A composition lists what happens and on which frame, right where it sets the
 * motion. `scripts/export-cues.mjs` writes the list to JSON, and
 * `scripts/sound-design.py` places a real recorded sound on each frame, ducks
 * the effects under the voice and returns the final MP4 plus a separate SFX WAV.
 *
 * Cue modules import only types from here (`import type`), so Node can read
 * them directly with type stripping.
 */
export type SoundMoment =
  /** A price appears: cinematic impact. */
  | "price"
  /** A strong piece of information (offer, warranty, headline): a lighter impact. */
  | "info"
  /** An element moves or slides in: whoosh, its length from `len`. */
  | "move"
  /** A scene change or cut: a short wipe. */
  | "transition"
  /** A camera (or the camera module) appears: camera shutter. */
  | "camera"
  /** A line of technical specs appears: a short digital sound. */
  | "spec"
  /** A badge, icon or small card pops in. */
  | "pop"
  /** A notification or a check mark. */
  | "notify"
  /** A deliberate glitch in the picture. */
  | "glitch";

export type SoundCue = {
  /** Frame where the motion happens: the loudest part of the sound lands here. */
  readonly frame: number;
  readonly type: SoundMoment;
  /** 1 = nominal level for this kind of moment. */
  readonly gain?: number;
  /** Seconds: the length of a move (whoosh). */
  readonly len?: number;
  /** Free text for the report, e.g. "price 89 000 DA". */
  readonly note?: string;
};

export type CueSheet = {
  readonly composition: string;
  readonly fps: number;
  readonly durationInFrames: number;
  readonly cues: readonly SoundCue[];
};
