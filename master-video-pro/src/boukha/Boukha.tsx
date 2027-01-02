import {
  AbsoluteFill,
  Html5Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Stage } from "../cinema360/stage";
import { ease, spring, track, type V3 } from "../cinema360/rig";
import { ZAIN } from "../fonts";
import {
  air,
  C,
  D,
  INTO_BLUE,
  INTO_LENS,
  INTO_STEAM,
  ONTO_CHIP,
  OUT_OF_GLASS,
  OUT_OF_LENS,
  shot,
} from "./camera";
import {
  Ask,
  Chamber,
  Chase,
  Colours,
  Engine,
  Heat,
  Price,
  RightWay,
  Road,
  Scale,
  Tunnel,
} from "./sets";
import { Boil } from "./openings/Boil";
import "../cinema360/films";
import "../hook-engine/registry";
import { at, pages, talkFrames, TOTAL } from "./timeline";

const SETS: [React.FC, number, number][] = [
  [Boil, 0, OUT_OF_GLASS],
  [Chase, OUT_OF_GLASS, INTO_LENS],
  [Tunnel, INTO_LENS, OUT_OF_LENS],
  [Heat, OUT_OF_LENS, INTO_STEAM],
  [Chamber, INTO_STEAM, ONTO_CHIP],
  [Engine, ONTO_CHIP, at(25.9)],
  [Road, at(24.3), at(29)],
  [Scale, at(27.6), at(32.3)],
  [RightWay, at(31.2), at(36.3)],
  [Price, at(35), at(39.3)],
  [Colours, at(38.9), INTO_BLUE],
  [Ask, INTO_BLUE, TOTAL],
];

/** Steam, darkness or colour that covers a join between two sets. */
const VEILS: [number, number, number, string][] = [
  [OUT_OF_GLASS - 4, OUT_OF_GLASS, OUT_OF_GLASS + 7, "#FFF4E2"],
  [INTO_LENS - 4, INTO_LENS, INTO_LENS + 7, "#0F2146"],
  [OUT_OF_LENS - 7, OUT_OF_LENS, OUT_OF_LENS + 8, "#F0A868"],
  [INTO_STEAM - 11, INTO_STEAM, INTO_STEAM + 12, "#EAF7F8"],
  [ONTO_CHIP - 4, ONTO_CHIP, ONTO_CHIP + 5, "#D8EEF5"],
  [INTO_BLUE - 6, INTO_BLUE, INTO_BLUE + 9, "#DFE9F7"],
];
const veil = (f: number): [string, number] => {
  for (const [a, b, c, color] of VEILS)
    if (f > a && f < c)
      return [
        color,
        f <= b ? ((f - a) / (b - a)) ** 1.6 : ((c - f) / (c - b)) ** 1.6,
      ];
  return ["#ffffff", 0];
};

/** Light ground for text that runs over the green hand. */
const PLATE: React.CSSProperties = {
  display: "inline-block",
  background: "rgba(252,253,254,.93)",
  borderRadius: 99,
  padding: "6px 34px 14px",
  textShadow: "none",
};

/** The running line: small, calm, one phrase at a time, the spoken word a little stronger. */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const p = pages.find((q) => f >= q.from && f < q.to);
  if (!p) return null;
  const { ink, horizon } = air(f);
  const on = ease(f, p.from - 1, p.from + 5);
  return (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        // the keys of the keyboard take the usual place for a moment
        bottom: f >= at(47.2) && f < at(48.2) ? 500 : 318,
        textAlign: "center",
        fontFamily: ZAIN,
        fontWeight: 800,
        fontSize: f >= at(49.25) ? 52 : 57,
        lineHeight: 1.3,
        textWrap: f >= at(49.25) ? "nowrap" : "balance",
        color: ink,
        opacity: on,
        translate: `0 ${(1 - on) * 14}px`,
        textShadow: `0 0 10px ${horizon}, 0 0 22px ${horizon}, 0 0 34px ${horizon}`,
      }}
    >
      <span style={f >= at(49.25) ? PLATE : undefined}>
        {p.words.map((w, i) => {
          const said = f >= w.from - 1;
          return (
            <span
              key={i}
              style={{
                opacity: said ? 1 : 0.42,
                margin: "0 7px",
                display: "inline-block",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </span>
    </div>
  );
};

/** A small label tied to a point in the world: it follows the object through every camera move. */
const Tag: React.FC<{
  readonly p: V3;
  readonly from: number;
  readonly to: number;
  readonly dx: number;
  readonly dy: number;
  readonly children: string;
}> = ({ p, from, to, dx, dy, children }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const q = track(shot(f), p);
  const s = Math.min(1, spring(f, from, 1.4, 0.8)) * (1 - ease(f, to - 6, to));
  const { ink } = air(f);
  // the label stays inside the picture when its point drifts away
  const room = 75 + children.length * 11;
  const x = Math.min(1080 - room, Math.max(room, q.x + dx));
  const y = Math.max(210, q.y + dy);
  return (
    <>
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", opacity: s }}
      >
        <circle
          cx={q.x}
          cy={q.y}
          r={9}
          fill="#fff"
          stroke={ink}
          strokeWidth={4}
        />
        <line
          x1={q.x}
          y1={q.y}
          x2={q.x + (x - q.x) * s * 0.94}
          y2={q.y + (y - q.y) * s * 0.94}
          stroke={ink}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          translate: "-50% -50%",
          scale: String(s),
          background: "rgba(255,255,255,.94)",
          color: ink,
          borderRadius: 99,
          padding: "10px 30px 14px",
          fontFamily: ZAIN,
          fontWeight: 800,
          fontSize: 50,
          whiteSpace: "nowrap",
        }}
        dir="rtl"
      >
        {children}
      </div>
    </>
  );
};

const CallToAction: React.FC = () => {
  const f = useCurrentFrame();
  const s = ease(f, talkFrames + 22, talkFrames + 34);
  return s <= 0 ? null : (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 286,
        textAlign: "center",
        opacity: s,
        translate: `0 ${(1 - s) * 30}px`,
        fontFamily: ZAIN,
        fontWeight: 800,
        fontSize: 68,
        color: "#10294F",
        textShadow: "0 0 18px #F3F7FA, 0 0 30px #F3F7FA",
      }}
    >
      <span style={{ ...PLATE, padding: "18px 44px 26px" }}>
        كتب{" "}
        <span
          style={{
            background: "#0F8A62",
            color: "#fff",
            borderRadius: 99,
            padding: "4px 34px 12px",
            textShadow: "none",
          }}
        >
          مهتم
        </span>{" "}
        في التعليقات
      </span>
    </div>
  );
};

export const Boukha: React.FC = () => {
  const f = useCurrentFrame();
  const cold = f - at(13);
  return (
    <AbsoluteFill style={{ background: "#F3F7FA" }}>
      <Stage
        shot={shot}
        air={air}
        floor={f < INTO_LENS || f >= OUT_OF_LENS}
        veil={veil(f)}
        heat={Math.max(
          ease(f, OUT_OF_LENS, at(9.6)) *
            (1 - ease(f, at(12.7), at(13.3))) *
            0.8,
          ease(f, at(23.3), at(24)) * (1 - ease(f, at(24.9), at(25.3))) * 0.5,
        )}
        front={
          f >= at(13) && f < INTO_STEAM
            ? {
                x: C,
                z: -16,
                r: Math.max(0.01, cold * 0.62),
                color: "#8FC9D2",
                rim: "#E9FFFF",
              }
            : undefined
        }
        span={
          f < OUT_OF_GLASS || (f < INTO_LENS && f > at(5.6))
            ? 2.2
            : f > at(25) && f < at(28.8)
              ? 9
              : 6
        }
      >
        {SETS.map(([Set, a, b], i) =>
          f >= a && f < b ? <Set key={i} /> : null,
        )}
      </Stage>
      <Tag p={[D, 0.2, 1.1]} from={at(18.0)} to={at(19.9)} dx={-250} dy={130}>
        السخانة
      </Tag>
      <Tag p={[D, 1.5, 0.3]} from={at(18.5)} to={at(19.9)} dx={-270} dy={-30}>
        تولّي بوخة
      </Tag>
      <Tag
        p={[D + 0.9, 2.9, 0.6]}
        from={at(19.05)}
        to={at(20.3)}
        dx={-130}
        dy={-230}
      >
        تبرد الفوق
      </Tag>
      <Tag
        p={[D + 1, 1.1, 0.3]}
        from={at(19.75)}
        to={at(20.7)}
        dx={-250}
        dy={60}
      >
        وترجع قطرة
      </Tag>
      <Captions />
      <CallToAction />
      <Html5Audio src={staticFile("boukha/mix.wav")} />
    </AbsoluteFill>
  );
};
