import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, AMIRI } from "../fonts";
import { FPS, TONE, type Tone } from "./timeline";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.bezier(0.7, 0, 0.2, 1);
export const ramp = (f: number, from: number, len = 12, ease = OUT) =>
  interpolate(f, [from, from + len], [0, 1], { ...clamp, easing: ease });
export const pop = (f: number, from: number, damping = 13) =>
  f < from
    ? 0
    : spring({ frame: f - from, fps: FPS, config: { damping, mass: 0.55 } });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const file = (n: string) => staticFile(`reseau/${n}`);

/** A coloured sheet of real-looking paper. */
export const Paper: React.FC<{
  readonly color: string;
  readonly crease?: boolean;
  readonly light?: string;
}> = ({ color, crease, light = "50% 30%" }) => (
  <AbsoluteFill
    style={{ background: color, transform: "translateZ(-160px) scale(1.32)" }}
  >
    <Img
      src={file(crease ? "crease.jpg" : "paper.jpg")}
      style={{ width: "100%", height: "100%", mixBlendMode: "multiply" }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 90% 70% at ${light}, rgba(255,255,255,.26), transparent 60%), radial-gradient(ellipse 120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,.3))`,
      }}
    />
  </AbsoluteFill>
);

/** Depth: children sit on planes that the slow camera drift slides apart. */
export const Cam: React.FC<{
  readonly from: number;
  readonly children: React.ReactNode;
  readonly push?: number;
  readonly turn?: number;
}> = ({ from, children, push = 0.07, turn = 1 }) => {
  const t = (useCurrentFrame() - from) / 60;
  const drift = Math.atan(t - 0.5);
  return (
    <AbsoluteFill style={{ perspective: 1500 }}>
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transform: `scale(${1 + push * t}) rotateY(${drift * 4.4 * turn}deg) rotateX(${-drift * 2}deg)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const Plane: React.FC<{
  readonly z: number;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ z, children, style }) => (
  <AbsoluteFill style={{ transform: `translateZ(${z}px)`, ...style }}>
    {children}
  </AbsoluteFill>
);

const FACE = {
  big: { fontFamily: ALEX, fontWeight: 900 },
  thin: { fontFamily: ALEX, fontWeight: 300 },
  serif: { fontFamily: AMIRI, fontWeight: 700 },
} as const;
/** One spoken word (or short group), set where it belongs in the layout. */
export const Word: React.FC<{
  readonly at: number;
  readonly y: number;
  readonly x?: number;
  readonly size: number;
  readonly color: string;
  readonly face?: keyof typeof FACE;
  readonly move?: "slam" | "rise" | "slide";
  readonly tilt?: number;
  readonly to?: number;
  readonly children: string;
}> = ({
  at,
  y,
  x = 540,
  size,
  color,
  face = "big",
  move = face === "big" ? "slam" : "rise",
  tilt = 0,
  to = 1e6,
  children,
}) => {
  const f = useCurrentFrame();
  if (f < at || f >= to) return null;
  const p = ramp(f, at, move === "slam" ? 7 : 10);
  const tall = face === "serif" ? 1.75 : 1.5;
  const inner: React.CSSProperties =
    move === "slam"
      ? {
          transform: `scale(${mix(1.5, 1, p)}) rotate(${(1 - p) * -5}deg)`,
          opacity: Math.min(1, p * 1.8),
          filter: p < 0.9 ? `blur(${(1 - p) * 13}px)` : undefined,
        }
      : move === "rise"
        ? { transform: `translateY(${(1 - p) * 105}%)` }
        : { transform: `translateX(${(1 - p) * 420}px)`, opacity: p };
  return (
    <div
      dir="auto"
      style={{
        position: "absolute",
        left: x - 700,
        width: 1400,
        top: y - (size * tall) / 2,
        height: size * tall,
        lineHeight: `${size * tall}px`,
        overflow: move === "rise" ? "hidden" : "visible",
        textAlign: "center",
        whiteSpace: "nowrap",
        fontSize: size,
        color,
        transform: `rotate(${tilt}deg)`,
        ...FACE[face],
      }}
    >
      <div style={inner}>{children}</div>
    </div>
  );
};

/** Usable frames [first, count]: in the others the head leaves the picture. */
const LOOPS = { A: [0, 39], B: [0, 42], D: [18, 15] } as const;
const rgb = (c: string, i: number) =>
  parseInt(c.slice(1 + i * 2, 3 + i * 2), 16) / 255;
/** The customer as a cut-out print, stepped at 15 fps like stop motion. */
export const Man: React.FC<{
  readonly clip: keyof typeof LOOPS;
  readonly from: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly tone?: Tone | null;
  readonly tilt?: number;
  readonly style?: React.CSSProperties;
}> = ({ clip, from, x, y, width, tone = null, tilt = 0, style }) => {
  const f = useCurrentFrame();
  const [first, n] = LOOPS[clip];
  const k = Math.max(0, Math.floor((f - from + 8) / 2)) % (2 * n - 2);
  const i = first + (k < n ? k : 2 * n - 2 - k);
  const id = `duo-${tone}`;
  return (
    <>
      {tone ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              {(["R", "G", "B"] as const).map((c, j) => {
                const table = `${rgb(TONE[tone][0], j)} ${rgb(TONE[tone][1], j)} ${rgb(TONE[tone][2], j)} 1`;
                const Fn = { R: "feFuncR", G: "feFuncG", B: "feFuncB" }[c] as
                  | "feFuncR"
                  | "feFuncG"
                  | "feFuncB";
                return <Fn key={c} type="table" tableValues={table} />;
              })}
            </feComponentTransfer>
          </filter>
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x - width / 2,
          top: y,
          width,
          filter: "drop-shadow(0 26px 26px rgba(0,0,0,.38))",
          transform: `rotate(${tilt}deg)`,
          ...style,
        }}
      >
        <Img
          src={file(`${clip}/${String(i).padStart(3, "0")}.png`)}
          style={{ width: "100%", filter: tone ? `url(#${id})` : undefined }}
        />
      </div>
    </>
  );
};

/** Cut paper: an SVG drawing that casts a soft shadow. */
export const Cut: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
  readonly lift?: number;
}> = ({ x, y, w, h, children, style, lift = 1 }) => (
  <svg
    width={w}
    height={h}
    viewBox={`0 0 ${w} ${h}`}
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      overflow: "visible",
      filter: `drop-shadow(0 ${14 * lift}px ${13 * lift}px rgba(0,0,0,.34))`,
      ...style,
    }}
  >
    {children}
  </svg>
);

/** A sheet with a torn top edge. `y` is where the tear sits. */
export const Torn: React.FC<{
  readonly y: number;
  readonly color: string;
  readonly variant?: 0 | 1;
  readonly tilt?: number;
  readonly children?: React.ReactNode;
}> = ({ y, color, variant = 0, tilt = 0, children }) => {
  const mask = (n: string): React.CSSProperties => ({
    WebkitMaskImage: `url(${file(`${n}${variant}.png`)})`,
    WebkitMaskSize: "1400px 260px",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: -160,
        top: y - 110,
        width: 1400,
        height: 2400,
        transform: `rotate(${tilt}deg)`,
        filter: "drop-shadow(0 -12px 18px rgba(0,0,0,.32))",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 1400,
          height: 260,
          background: "#FBF9F4",
          ...mask("torn-rim"),
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1400,
          height: 260,
          background: color,
          ...mask("torn-body"),
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 259,
          width: 1400,
          bottom: 0,
          background: color,
        }}
      />
      {children}
    </div>
  );
};

/** How a scene arrives over the one before it. */
export const Enter: React.FC<{
  readonly from: number;
  readonly how: "cut" | "torn" | "iris" | "side" | "drop";
  readonly cx?: number;
  readonly cy?: number;
  readonly children: React.ReactNode;
}> = ({ from, how, cx = 540, cy = 800, children }) => {
  const f = useCurrentFrame();
  const p = ramp(f, from - 7, 11, INOUT);
  if (how === "cut" ? f < from - 1 : f < from - 7) return null;
  if (how === "cut" || p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (how === "iris")
    return (
      <AbsoluteFill
        style={{ clipPath: `circle(${p * 1750}px at ${cx}px ${cy}px)` }}
      >
        {children}
      </AbsoluteFill>
    );
  if (how === "torn") {
    const y = mix(2000, -260, p);
    return (
      <>
        <Torn y={y - 34} color="#FBF9F4" variant={1} />
        <AbsoluteFill
          style={{
            clipPath: `inset(${Math.max(0, y + 60)}px 0 0 0)`,
            transform: `translateY(${(1 - p) * 160}px)`,
          }}
        >
          {children}
        </AbsoluteFill>
      </>
    );
  }
  if (how === "side")
    return (
      <AbsoluteFill
        style={{
          transform: `translateX(${(1 - p) * -1140}px) rotate(${(1 - p) * -4}deg)`,
          boxShadow: "0 0 90px rgba(0,0,0,.6)",
        }}
      >
        {children}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill
      style={{
        transform: `perspective(1800px) translateY(${(1 - p) * -1960}px) rotateX(${(1 - p) * 26}deg)`,
        boxShadow: "0 0 90px rgba(0,0,0,.6)",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
