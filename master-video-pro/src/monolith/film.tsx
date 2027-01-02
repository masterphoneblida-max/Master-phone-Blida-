import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { PLEX, TITLE } from "../fonts";
import { FPS } from "./timeline";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const SOFT = Easing.bezier(0.6, 0, 0.2, 1);
export const IN = Easing.in(Easing.cubic);
export const ramp = (f: number, from: number, len = 14, ease = OUT) =>
  interpolate(f, [from, from + len], [0, 1], { ...clamp, easing: ease });
export const pop = (f: number, from: number, damping = 13) =>
  f < from
    ? 0
    : spring({ frame: f - from, fps: FPS, config: { damping, mass: 0.7 } });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const shake = (f: number, hit: number, k = 1): [number, number] => {
  if (f < hit) return [0, 0];
  const e = Math.exp(-(f - hit) / 5) * k;
  return [Math.sin(f * 2.7) * e, Math.cos(f * 3.4) * e];
};

/** The air of a scene: a vertical gradient with one glow where the light is. */
export const Air: React.FC<{
  readonly top: string;
  readonly low: string;
  readonly glow?: string;
  readonly at?: string;
  readonly reach?: string;
}> = ({ top, low, glow, at = "50% 38%", reach = "70% 42%" }) => (
  <AbsoluteFill
    style={{
      background: `${glow ? `radial-gradient(ellipse ${reach} at ${at}, ${glow}, transparent 100%), ` : ""}linear-gradient(${top}, ${low})`,
    }}
  />
);
/** One soft shaft of light falling through the air. */
export const Shaft: React.FC<{
  readonly x: number;
  readonly color: string;
  readonly width?: number;
  readonly tilt?: number;
  readonly power?: number;
}> = ({ x, color, width = 420, tilt = 14, power = 0.35 }) => (
  <div
    style={{
      position: "absolute",
      left: x - width / 2,
      top: -260,
      width,
      height: 2100,
      transformOrigin: "50% 0",
      transform: `rotate(${tilt}deg)`,
      background: `linear-gradient(${color}, transparent 86%)`,
      clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)",
      filter: "blur(26px)",
      opacity: power,
    }}
  />
);
/** Out-of-focus dust close to the lens. */
export const Bokeh: React.FC<{
  readonly color: string;
  readonly n?: number;
  readonly seed?: string;
}> = ({ color, n = 7, seed = "b" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const s = 26 + r("s") * 90;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r("x") * 1080 + Math.sin(f / 40 + i) * 40,
              top: ((r("y") * 2100 - f * (1 + r("v") * 2.4)) % 2100) + 60,
              width: s,
              height: s,
              borderRadius: 999,
              background: color,
              opacity: 0.07 + r("o") * 0.12,
              filter: "blur(7px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Words come into focus as they are spoken. */
export const Say: React.FC<{
  readonly at: number;
  readonly y: number;
  readonly x?: number;
  readonly size: number;
  readonly color: string;
  readonly face?: "title" | "line" | "thin";
  readonly to?: number;
  readonly soft?: number;
  readonly children: string;
}> = ({
  at,
  y,
  x = 540,
  size,
  color,
  face = "title",
  to = 1e6,
  soft = 0,
  children,
}) => {
  const f = useCurrentFrame();
  if (f < at - 1 || f >= to) return null;
  const p = ramp(f, at - 1, face === "title" ? 11 : 8);
  const gone = ramp(f, to - 5, 5, Easing.linear);
  const blur = (1 - p) * 20 + soft + gone * 12;
  const h = size * 1.7;
  return (
    <div
      dir="auto"
      style={{
        position: "absolute",
        left: x - 700,
        width: 1400,
        top: y - h / 2,
        height: h,
        lineHeight: `${h}px`,
        textAlign: "center",
        whiteSpace: "nowrap",
        fontFamily: face === "title" ? TITLE : PLEX,
        fontWeight: face === "title" ? 700 : face === "line" ? 500 : 300,
        fontSize: size,
        color,
        opacity: Math.min(1, p * 1.6) * (1 - gone),
        transform: `translateY(${(1 - p) * 34}px) scale(${mix(face === "title" ? 1.16 : 1.04, 1, p) + (f - at) * 0.0006})`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

/** Lens finish shared by every shot: soft vignette and moving film grain. */
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 95% 78% at 50% 48%, transparent 55%, rgba(0,0,0,.34))",
        }}
      />
      <Img
        src={staticFile("monolith/grain.png")}
        style={{
          position: "absolute",
          left: -Math.floor(random(`gx${f}`) * 200),
          top: -Math.floor(random(`gy${f}`) * 200),
          width: 1400,
          height: 2200,
          opacity: 0.16,
          mixBlendMode: "overlay",
        }}
      />
    </>
  );
};

export type Move =
  | "cut"
  | "down"
  | "up"
  | "push"
  | "phone"
  | "lens"
  | "gate"
  | "turn";
/** Scene change as one continuous camera move, with real directional blur. */
export const Shot: React.FC<{
  readonly from: number;
  readonly to: number;
  readonly enter: Move;
  readonly leave: Move;
  readonly children: React.ReactNode;
}> = ({ from, to, enter, leave, children }) => {
  const f = useCurrentFrame();
  const x = 0;
  let y = 0;
  let z = 1;
  const bx = 0;
  let by = 0;
  let all = 0;
  let clip: string | undefined;
  let opacity = 1;
  const a = ramp(f, from - 5, 11, OUT);
  const b = ramp(f, to - 5, 5, IN);
  if (a < 1 && (enter === "down" || enter === "up")) {
    y = (enter === "down" ? 1 : -1) * (1 - a) * 900;
    by = (1 - a) * 90;
    opacity = f < from ? 0 : 1;
  }
  if (b > 0 && (leave === "down" || leave === "up")) {
    y = (leave === "down" ? -1 : 1) * b * 900;
    by = b * 90;
    opacity = f >= to ? 0 : 1;
  }
  if (a < 1 && enter === "push") {
    z = mix(0.72, 1, a);
    all = (1 - a) * 16;
    opacity = f < from ? 0 : 1;
  }
  if (b > 0 && leave === "push") {
    z = mix(1, 1.9, b);
    all = b * 18;
    opacity = f >= to ? 0 : 1;
  }
  if (enter === "phone" && f < from + 11) {
    const p = interpolate(f, [from - 7, from + 9], [0, 1], {
      ...clamp,
      easing: SOFT,
    });
    const w = mix(0, 1500, p * p);
    const h = w * 2.15;
    clip = `inset(${960 - h / 2}px ${540 - w / 2}px ${960 - h / 2}px ${540 - w / 2}px round ${w * 0.11}px)`;
  }
  // Out of the hook: the phone-shaped opening is done within ten frames.
  if (enter === "gate" && f < from + 10) {
    const p = interpolate(f, [from - 1, from + 10], [0, 1], {
      ...clamp,
      easing: SOFT,
    });
    const w = 1500 * p ** 1.35;
    const h = w * 2.15;
    const y0 = mix(1240, 960, p);
    clip = `inset(${y0 - h / 2}px ${540 - w / 2}px ${1920 - y0 - h / 2}px ${540 - w / 2}px round ${w * 0.11}px)`;
  }
  // A phone turning its screen to us: a sliver of light, then the next world.
  if (enter === "turn" && f < from + 10) {
    const p = interpolate(f, [from, from + 10], [0, 1], clamp);
    const h = mix(1500, 3300, p ** 2.4);
    const w = (h / 2.15) * interpolate(p, [0, 0.55], [0.02, 1], clamp);
    clip = `inset(${960 - h / 2}px ${540 - w / 2}px ${960 - h / 2}px ${540 - w / 2}px round ${w * 0.11}px)`;
  }
  if (enter === "lens" && f < from + 11) {
    const p = interpolate(f, [from - 7, from + 9], [0, 1], {
      ...clamp,
      easing: SOFT,
    });
    clip = `circle(${p * p * 1150}px at 540px 900px)`;
  }
  if (
    f < from &&
    (enter === "cut" || enter === "gate" || enter === "turn" || opacity === 0)
  )
    return null;
  const id = `blur-${from}`;
  const moving = bx + by > 1;
  return (
    <AbsoluteFill style={{ clipPath: clip, opacity }}>
      {moving ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation={`${bx} ${by}`} edgeMode="duplicate" />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          transform: `translate(${x}px, ${y}px) scale(${z * (1 + Math.abs(y) / 1000)})`,
          filter: moving
            ? `url(#${id})`
            : all > 0.5
              ? `blur(${all}px)`
              : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
