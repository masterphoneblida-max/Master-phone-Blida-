import { Video } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import {
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CAIRO, FONT } from "../fonts";
import { FPS } from "./timeline";

export const INK = "#07040E";
export const VIOLET = "#7C3AED";
export const LILAC = "#B794FF";
export const RED = "#F5213F";
export const BRAND = `linear-gradient(100deg, ${VIOLET}, ${RED})`;
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const out = Easing.bezier(0.16, 1, 0.3, 1);

export const ar: CSSProperties = {
  fontFamily: CAIRO,
  fontWeight: 900,
  color: "white",
  lineHeight: 1.3,
  whiteSpace: "nowrap",
};
export const en: CSSProperties = {
  fontFamily: FONT,
  fontWeight: 900,
  color: "white",
  lineHeight: 1.05,
  whiteSpace: "nowrap",
};

/** Springy 0 -> 1 from timeline frame `from` (with a small overshoot). */
export const pop = (frame: number, from: number, damping = 13) =>
  spring({ frame: frame - from, fps: FPS, config: { damping, mass: 0.55 } });
/** Eased 0 -> 1 between two timeline frames. */
export const ramp = (frame: number, from: number, length = 14) =>
  interpolate(frame, [from, from + length], [0, 1], { ...clamp, easing: out });

export const Glass: React.FC<{
  readonly children?: ReactNode;
  readonly style?: CSSProperties;
  readonly glow?: string;
}> = ({ children, style, glow = LILAC }) => (
  <div
    style={{
      position: "absolute",
      borderRadius: 48,
      background:
        "linear-gradient(150deg, rgba(74,44,140,0.72), rgba(20,11,42,0.94) 60%)",
      border: `3px solid ${glow}88`,
      boxShadow: `0 40px 90px rgba(0,0,0,0.55), 0 0 60px ${glow}33, inset 0 2px 0 rgba(255,255,255,0.18)`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** A cropped piece of the original footage in a glass window. */
export const Footage: React.FC<{
  readonly file: string;
  readonly from: number;
  readonly to: number;
  readonly style: CSSProperties;
  /** Speed ramp: starts at 2x and settles to slow motion. */
  readonly rampSpeed?: boolean;
  readonly start?: number;
  readonly speed?: number;
}> = ({ file, from, to, style, rampSpeed, start = 0, speed = 0.9 }) => {
  const frame = useCurrentFrame();
  const src = staticFile(`magic6/${file}.mp4`);
  const a = from - 12;
  const split = rampSpeed ? Math.min(26, to - a) : 0;
  const fill: CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
  };
  const sweep = ((frame - from) % 95) / 30;
  return (
    <div
      style={{
        position: "absolute",
        overflow: "hidden",
        borderRadius: 48,
        background: `radial-gradient(circle at 50% 30%, #3B2374, ${INK})`,
        border: `4px solid ${LILAC}`,
        boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 70px ${VIOLET}66`,
        ...style,
      }}
    >
      {/* Still frame: what the window shows once its clip has played. */}
      <Img
        src={staticFile(`magic6/${file}.jpg`)}
        style={{ ...fill, objectFit: "cover" }}
      />
      {split ? (
        <Sequence from={a} durationInFrames={split} layout="none">
          <Video
            muted
            src={src}
            trimBefore={start}
            playbackRate={2}
            objectFit="cover"
            style={fill}
          />
        </Sequence>
      ) : null}
      <Sequence
        from={a + split}
        durationInFrames={Math.max(1, to + 12 - a - split)}
        layout="none"
      >
        <Video
          muted
          src={src}
          trimBefore={start + split * 2}
          playbackRate={rampSpeed ? 0.7 : speed}
          objectFit="cover"
          style={fill}
        />
      </Sequence>
      <div
        style={{
          position: "absolute",
          top: -200,
          bottom: -200,
          width: 120,
          left: `${interpolate(sweep, [0, 1], [-30, 130], clamp)}%`,
          rotate: "18deg",
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)",
        }}
      />
    </div>
  );
};

/** The real phone back from the video, as a solid slab that turns in 3D. */
export const Phone3D: React.FC<{
  readonly width: number;
  readonly rx?: number;
  readonly ry?: number;
  readonly rz?: number;
  readonly label?: boolean;
  readonly style?: CSSProperties;
  readonly sweep?: number;
}> = ({ width, rx = 0, ry = 0, rz = 0, label, style, sweep = -1 }) => {
  const height = (width * 1630) / 760;
  const radius = width * 0.113;
  const layers = 11;
  const depth = width * 0.085;
  const face: CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: radius,
    backfaceVisibility: "hidden",
    overflow: "hidden",
  };
  return (
    <div
      style={{
        position: "absolute",
        width,
        height,
        perspective: 2200,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
        }}
      >
        {Array.from({ length: layers }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: radius,
              background: i % 5 === 0 ? "#8D86A8" : "#4B4660",
              transform: `translateZ(${depth * (i / (layers - 1) - 0.5)}px)`,
            }}
          />
        ))}
        <div style={{ ...face, transform: `translateZ(${depth / 2 + 1}px)` }}>
          <Img
            src={staticFile(`magic6/back-${label ? "label" : "clean"}.png`)}
            style={{ width: "100%", height: "100%", display: "block" }}
          />
          <div
            style={{
              position: "absolute",
              top: "-20%",
              height: "140%",
              width: "34%",
              left: `${sweep * 170 - 50}%`,
              rotate: "20deg",
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
            }}
          />
        </div>
        <div
          style={{
            ...face,
            transform: `rotateY(180deg) translateZ(${depth / 2 + 1}px)`,
            background: `linear-gradient(160deg, #2A1658, ${INK} 60%, #5B0B22)`,
            border: "6px solid #15111F",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "2.4%",
              left: "36%",
              width: "28%",
              height: "3.4%",
              borderRadius: 99,
              background: "black",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export const PriceTag: React.FC<{
  readonly scale: number;
  readonly swing: number;
  readonly style?: CSSProperties;
}> = ({ scale, swing, style }) => (
  <div
    style={{
      position: "absolute",
      transformOrigin: "50% 0%",
      rotate: `${swing}deg`,
      scale: String(scale),
      ...style,
    }}
  >
    <div
      style={{
        width: 8,
        height: 70,
        margin: "0 auto",
        background: "rgba(255,255,255,0.8)",
      }}
    />
    <div
      style={{
        background: BRAND,
        borderRadius: 36,
        padding: "20px 44px 26px",
        border: "5px solid white",
        boxShadow: "0 30px 70px rgba(0,0,0,0.6)",
        textAlign: "center",
      }}
    >
      <div style={{ ...ar, fontSize: 44, lineHeight: 1.1 }}>السعر</div>
      <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
        <span style={{ ...en, fontSize: 104 }}>102 000</span>
        <span style={{ ...ar, fontSize: 56 }}>دج</span>
      </div>
    </div>
  </div>
);
