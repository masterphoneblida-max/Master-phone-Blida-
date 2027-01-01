import { Audio } from "@remotion/media";
import React from "react";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import manifest from "../openverse/sfx.json";

/**
 * Sound effects for every montage. Each effect uses the Openverse file fetched
 * by `node scripts/openverse.mjs sfx` when there is one (see
 * src/openverse/sfx.json and public/sfx/openverse/CREDITS.md), and the
 * built-in synthesized sound otherwise.
 */
export type SfxName =
  | "whoosh"
  | "impact"
  | "shutter"
  | "glitch"
  | "pop"
  | "transition"
  | "notification";

type Source = {
  readonly file: string;
  /** Default level, under the voice (which always plays at 1). */
  readonly volume: number;
  readonly durationMs: number;
  /** Where the loudest moment sits in the file: it lands on the cue frame. */
  readonly peakMs: number;
};

/** Built-in sounds from scripts/prepare.py, used when Openverse has no file. */
const BUILT_IN: Record<SfxName, Source> = {
  whoosh: {
    file: "sfx/whoosh.wav",
    volume: 0.25,
    durationMs: 550,
    peakMs: 270,
  },
  impact: { file: "sfx/hit.wav", volume: 0.3, durationMs: 700, peakMs: 10 },
  shutter: { file: "sfx/shutter.wav", volume: 0.3, durationMs: 170, peakMs: 0 },
  glitch: { file: "sfx/buzz.wav", volume: 0.1, durationMs: 300, peakMs: 0 },
  pop: { file: "sfx/pop.wav", volume: 0.2, durationMs: 130, peakMs: 0 },
  // eslint-disable-next-line @remotion/non-pure-animation -- a sound name, not CSS
  transition: {
    file: "sfx/whoosh.wav",
    volume: 0.22,
    durationMs: 550,
    peakMs: 270,
  },
  notification: {
    file: "sfx/ding.wav",
    volume: 0.12,
    durationMs: 500,
    peakMs: 0,
  },
};

const fetched = manifest.effects as Partial<Record<SfxName, Source>>;

export const sfxSource = (name: SfxName): Source =>
  fetched[name] ?? BUILT_IN[name];

/** True when the effect comes from Openverse rather than the built-in sound. */
export const isFromOpenverse = (name: SfxName) => Boolean(fetched[name]);

export type SfxCue = {
  readonly name: SfxName;
  /** Frame of the motion (cut, hit, pop-in): the loudest part of the sound lands here. */
  readonly frame: number;
  /** Multiplies the effect's default level. */
  readonly gain?: number;
};

export type Span = { readonly from: number; readonly to: number };

/** Spans where someone speaks, from caption pages (see makeTimeline). */
export const speechFromPages = (
  pages: readonly {
    words: readonly { from: number }[];
    from: number;
    to: number;
  }[],
): Span[] => pages.map((p) => ({ from: p.words[0]?.from ?? p.from, to: p.to }));

/** Moves a cue onto the nearest word start within `maxShift` frames, so a pop lands on the word. */
export const snapToWord = (
  frame: number,
  words: readonly { from: number }[],
  maxShift = 4,
) => {
  let best = frame;
  let gap = maxShift + 1;
  for (const w of words) {
    const d = Math.abs(w.from - frame);
    if (d < gap) [best, gap] = [w.from, d];
  }
  return best;
};

const RAMP = 4;
/** 1 inside speech, 0 away from it, with a short ramp so levels never jump. */
const speechAt = (frame: number, speech: readonly Span[]) => {
  let v = 0;
  for (const s of speech) {
    if (frame >= s.from && frame <= s.to) return 1;
    const d = frame < s.from ? s.from - frame : frame - s.to;
    if (d < RAMP) v = Math.max(v, 1 - d / RAMP);
  }
  return v;
};

/**
 * Plays sound effects on their cue frames. Over speech each effect drops to
 * `duck` of its level so the original voice stays clear; the voice itself is
 * never touched.
 */
export const SfxTrack: React.FC<{
  readonly cues: readonly SfxCue[];
  readonly speech?: readonly Span[];
  /** Effect level while someone speaks (0-1). Default 0.5 (about -6 dB). */
  readonly duck?: number;
}> = ({ cues, speech = [], duck = 0.5 }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.map((cue, i) => {
        const src = sfxSource(cue.name);
        const lead = Math.round((src.peakMs / 1000) * fps);
        const from = Math.max(cue.frame - lead, 0);
        const frames = Math.max(Math.ceil((src.durationMs / 1000) * fps), 2);
        const level = src.volume * (cue.gain ?? 1);
        return (
          <Sequence
            key={i}
            name={`SFX ${cue.name}`}
            from={from}
            durationInFrames={frames}
            layout="none"
          >
            <Audio
              src={staticFile(src.file)}
              volume={(f) =>
                level * (1 - (1 - duck) * speechAt(from + f, speech))
              }
            />
          </Sequence>
        );
      })}
    </>
  );
};
