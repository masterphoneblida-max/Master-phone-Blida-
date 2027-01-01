import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { FONT } from "../fonts";
import {
  isFromOpenverse,
  SfxCue,
  SfxName,
  SfxTrack,
  sfxSource,
} from "../lib/sfx";

/** One card per effect; each sound lands on its card's motion. */
const ORDER: [SfxName, string][] = [
  ["whoosh", "Whoosh"],
  ["impact", "Cinematic Impact"],
  ["shutter", "Camera Shutter"],
  ["glitch", "Glitch"],
  ["pop", "Pop"],
  ["transition", "Digital Transition"],
  ["notification", "Notification"],
];
const STEP = 24;
const IN = 8; // frames of motion before the card lands
export const SFX_DEMO_FRAMES = ORDER.length * STEP + 30;

const CUES: SfxCue[] = ORDER.map(([name], i) => ({
  name,
  frame: i * STEP + IN,
}));

const Card: React.FC<{ name: SfxName; label: string }> = ({ name, label }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, IN], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const credit = isFromOpenverse(name)
    ? "Openverse"
    : "built-in (run openverse.mjs sfx)";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          translate: `${(1 - t) * 900}px 0`,
          scale: String(0.9 + 0.1 * t),
          padding: "60px 80px",
          borderRadius: 48,
          background: "#F5B82E",
          color: "#070B16",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 96,
          textAlign: "center",
        }}
      >
        {label}
        <div style={{ fontSize: 36, fontWeight: 600, marginTop: 16 }}>
          {credit} · {sfxSource(name).file}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SfxDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#070B16" }}>
    {ORDER.map(([name, label], i) => (
      <Sequence key={name} name={label} from={i * STEP} durationInFrames={STEP}>
        <Card name={name} label={label} />
      </Sequence>
    ))}
    <SfxTrack cues={CUES} />
  </AbsoluteFill>
);
