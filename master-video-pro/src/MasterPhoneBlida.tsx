import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";

const GOLD = "#F5B82E";
const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#070B16", overflow: "hidden" }}>
      <Interactive.Div
        name="Glow"
        style={{
          position: "absolute",
          left: -360,
          top: -100,
          width: 1800,
          height: 1800,
          background:
            "radial-gradient(circle, rgba(38,92,190,0.55) 0%, rgba(38,92,190,0) 65%)",
          translate: interpolate(
            frame,
            [0, durationInFrames],
            ["-120px 120px", "120px -120px"],
          ),
        }}
      />
    </AbsoluteFill>
  );
};

// The phone outline draws itself, then a light sweeps across the screen.
const Phone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Interactive.Div
      name="Phone"
      style={{
        position: "absolute",
        left: 340,
        top: 290,
        width: 400,
        height: 780,
        translate: interpolate(
          frame,
          [0, 1.2 * fps, 5 * fps],
          ["0px 80px", "0px 0px", "0px -24px"],
          { ...clamp, easing: easeOut },
        ),
        rotate: interpolate(frame, [0, 1.4 * fps], ["-10deg", "0deg"], {
          ...clamp,
          easing: easeOut,
        }),
      }}
    >
      <svg width={400} height={780} viewBox="0 0 400 780" fill="none">
        <defs>
          <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1C3F86" />
            <stop offset="1" stopColor="#0B1630" />
          </linearGradient>
          <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="screenClip">
            <rect x="24" y="24" width="352" height="732" rx="50" />
          </clipPath>
        </defs>
        <g clipPath="url(#screenClip)">
          <rect
            width="400"
            height="780"
            fill="url(#screen)"
            opacity={interpolate(frame, [0.7 * fps, 1.3 * fps], [0, 1], clamp)}
          />
          <rect
            x={interpolate(frame, [1.5 * fps, 2.7 * fps], [-420, 560], clamp)}
            y="-100"
            width="220"
            height="980"
            fill="url(#sweep)"
            transform="skewX(-15)"
          />
        </g>
        <rect
          x="8"
          y="8"
          width="384"
          height="764"
          rx="66"
          stroke={GOLD}
          strokeWidth="12"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={interpolate(frame, [0, 1.1 * fps], [1, 0], {
            ...clamp,
            easing: Easing.inOut(Easing.cubic),
          })}
        />
        <rect
          x="140"
          y="50"
          width="120"
          height="34"
          rx="17"
          fill="#070B16"
          opacity={interpolate(frame, [0.9 * fps, 1.3 * fps], [0, 1], clamp)}
        />
      </svg>
      <Interactive.Div
        name="Monogram"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 230,
          color: "white",
          opacity: interpolate(frame, [1 * fps, 1.3 * fps], [0, 1], clamp),
          scale: interpolate(frame, [1 * fps, 1.9 * fps], [0.5, 1], {
            ...clamp,
            easing: Easing.spring({ damping: 12 }),
          }),
        }}
      >
        M
      </Interactive.Div>
    </Interactive.Div>
  );
};

const Line: React.FC<{
  readonly text: string;
  readonly delay: number;
  readonly size: number;
  readonly color: string;
}> = ({ text, delay, size, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ overflow: "hidden", lineHeight: 1.08 }}>
      <Interactive.Div
        name={text}
        style={{
          fontSize: size,
          color,
          translate: interpolate(
            frame,
            [delay * fps, (delay + 0.7) * fps],
            ["0px 220px", "0px 0px"],
            { ...clamp, easing: easeOut },
          ),
        }}
      >
        {text}
      </Interactive.Div>
    </div>
  );
};

const Title: React.FC = () => {
  return (
    <Interactive.Div
      name="Title"
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1170,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 900,
      }}
    >
      <Line text="MASTER" delay={1.3} size={190} color="white" />
      <Line text="PHONE" delay={1.5} size={190} color="white" />
      <Line text="BLIDA" delay={1.7} size={190} color={GOLD} />
    </Interactive.Div>
  );
};

export const MasterPhoneBlida: React.FC = () => {
  return (
    <AbsoluteFill>
      <Background />
      <Phone />
      <Title />
    </AbsoluteFill>
  );
};
