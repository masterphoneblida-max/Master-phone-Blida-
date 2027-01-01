import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CAIRO } from "../fonts";
import { PAGES } from "./timeline";

export const INK = "#08050F";
export const VIOLET = "#7C3AED";
export const LILAC = "#B794FF";
export const RED = "#F5213F";
export const BRAND = `linear-gradient(100deg, ${VIOLET}, ${RED})`;
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const out = Easing.bezier(0.16, 1, 0.3, 1);

/** Springy 0 -> 1 starting at `delay` frames. */
export const usePop = (delay: number, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.6 } });
};

/** Fades its children out during the last frames of the enclosing Sequence. */
export const Leave: React.FC<{
  readonly children: ReactNode;
  readonly frames?: number;
}> = ({ children, frames = 7 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{ opacity: interpolate(frame, [d - frames, d], [1, 0], clamp) }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Dim: React.FC<{ readonly max?: number }> = ({ max = 0.86 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(frame, [0, 8], [0, max], clamp),
        background: `radial-gradient(circle at 20% 15%, #35137A 0%, transparent 55%), radial-gradient(circle at 90% 75%, #6B0A22 0%, transparent 50%), ${INK}`,
      }}
    />
  );
};

export const Pill: React.FC<{
  readonly children: ReactNode;
  readonly delay?: number;
  readonly style?: CSSProperties;
}> = ({ children, delay = 0, style }) => {
  const p = usePop(delay);
  return (
    <div
      dir="rtl"
      style={{
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: 56,
        lineHeight: 1.3,
        color: "white",
        background: BRAND,
        padding: "12px 44px 16px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        scale: String(p),
        boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const CaptionPage: React.FC<{ readonly index: number }> = ({ index }) => {
  const page = PAGES[index];
  const frame = useCurrentFrame();
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        maxWidth: 940,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "4px 8px",
        padding: "14px 26px 20px",
        borderRadius: 34,
        background: "rgba(8,5,15,0.86)",
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: 66,
        lineHeight: 1.35,
        translate: `0px ${interpolate(frame, [page.from, page.from + 6], [26, 0], { ...clamp, easing: out })}px`,
        opacity: interpolate(
          frame,
          [page.from, page.from + 3],
          [0.2, 1],
          clamp,
        ),
      }}
    >
      {page.words.map((w, i) => {
        const end = page.words[i + 1]?.from ?? page.to;
        const active = frame >= w.from && frame < end;
        return (
          <span
            key={w.from + w.text}
            style={{
              padding: "0 14px",
              borderRadius: 18,
              whiteSpace: "nowrap",
              color: frame >= w.from ? "white" : "rgba(255,255,255,0.55)",
              background: active ? BRAND : "transparent",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const Captions: React.FC<{ readonly hideBefore: number }> = ({
  hideBefore,
}) => {
  const frame = useCurrentFrame();
  const index = PAGES.findIndex((p) => frame >= p.from && frame < p.to);
  if (index < 0 || frame < hideBefore) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1390,
        height: 240,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CaptionPage index={index} />
    </div>
  );
};

/** Diagonal brand-coloured blades crossing the frame; centred on a cut. */
export const WIPE = 18;
export const Wipe: React.FC<{ readonly flip?: boolean }> = ({ flip }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", scale: flip ? "-1 1" : "1 1" }}>
      {[RED, INK, VIOLET].map((color, i) => (
        <div
          key={color}
          style={{
            position: "absolute",
            top: -300,
            height: 2520,
            width: i === 1 ? 1500 : 420,
            left: i === 0 ? 1290 : i === 1 ? -200 : -610,
            background: color,
            rotate: "12deg",
            translate: `${interpolate(frame, [0, WIPE / 2, WIPE], [-2600, 0, 2600], { easing: (t) => t })}px 0px`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
