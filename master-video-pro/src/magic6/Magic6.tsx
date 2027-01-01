import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CAIRO } from "../fonts";
import { cameraAt } from "./camera";
import {
  ar,
  BRAND,
  clamp,
  en,
  INK,
  LILAC,
  out,
  Phone3D,
  pop,
  PriceTag,
  ramp,
  RED,
  VIOLET,
} from "./kit";
import { SCENES, Tick } from "./stations";
import {
  at,
  BOARD,
  byeFrom,
  END_FRAMES,
  pages,
  STATIONS,
  STRONG,
  talkFrames,
} from "./timeline";

const Path: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={BOARD.width}
      height={BOARD.height}
      style={{ position: "absolute", overflow: "visible" }}
    >
      {STATIONS.slice(1).map((s, i) => {
        const a = STATIONS[i];
        const d = `M${a.x + 540} ${a.y + 790} L${s.x + 540} ${s.y + 790}`;
        const p = interpolate(frame, [s.from - 14, s.from + 8], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.quad),
        });
        return (
          <g key={s.id} fill="none" strokeLinecap="round">
            <path d={d} stroke="#7C3AED44" strokeWidth="26" />
            <path
              d={d}
              stroke={RED}
              strokeWidth="60"
              opacity={p ? 0.22 : 0}
              pathLength={1}
              strokeDasharray="1 1.1"
              strokeDashoffset={1 - p}
            />
            <path
              d={d}
              stroke={RED}
              strokeWidth="22"
              opacity={p ? 1 : 0}
              pathLength={1}
              strokeDasharray="1 1.1"
              strokeDashoffset={1 - p}
            />
            <path
              d={d}
              stroke="white"
              strokeWidth="7"
              strokeDasharray="30 90"
              strokeDashoffset={-frame * 6}
              opacity={p > 0.98 ? 0.9 : 0}
            />
          </g>
        );
      })}
    </svg>
  );
};

const World: React.FC = () => {
  const frame = useCurrentFrame();
  const v = cameraAt(frame);
  const far = v.zoom < 0.5 && frame > byeFrom - 10;
  const blur = v.blurX + v.blurY > 1.5 || v.blurZ > 0.5;
  return (
    <AbsoluteFill>
      {/* Two star layers move slower than the board: parallax depth. */}
      {[0.12, 0.3].map((k, layer) => (
        <AbsoluteFill key={k} style={{ overflow: "hidden" }}>
          {Array.from({ length: 26 }, (_, i) => {
            const size = 5 + ((i * 7) % 9) + layer * 5;
            const wrap = (n: number, m: number) => ((n % m) + m) % m;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: wrap(i * 419 - v.x * k, 1180) - 50,
                  top:
                    wrap(i * 733 - v.y * k - frame * (0.5 + layer), 2020) - 50,
                  width: size,
                  height: size,
                  borderRadius: size,
                  background: i % 3 ? LILAC : RED,
                  opacity: 0.25 + layer * 0.25,
                }}
              />
            );
          })}
        </AbsoluteFill>
      ))}
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="move" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur
            stdDeviation={`${v.blurX + v.blurZ} ${v.blurY + v.blurZ}`}
          />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          perspective: 1900,
          filter: blur ? "url(#move)" : undefined,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 960,
            transformOrigin: "0 0",
            transform: `rotateX(${v.rx}deg) rotateY(${v.ry}deg) rotateZ(${v.rz}deg) scale(${v.zoom}) translate(${-v.x}px, ${-v.y}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -1500,
              top: -1500,
              width: BOARD.width + 3000,
              height: BOARD.height + 3000,
              backgroundImage:
                "linear-gradient(#B794FF1c 3px, transparent 3px), linear-gradient(90deg, #B794FF1c 3px, transparent 3px)",
              backgroundSize: "150px 150px",
            }}
          />
          <Path />
          {STATIONS.map((s, i) => {
            const end = STATIONS[i + 1]?.from ?? byeFrom;
            if (!far && (frame < s.from - 16 || frame > end + 16)) {
              if (frame < byeFrom - 10 || frame < s.from) return null;
            }
            const Scene = SCENES[s.id];
            return (
              <div
                key={s.id}
                style={{
                  position: "absolute",
                  left: s.x,
                  top: s.y,
                  width: 1080,
                  height: 1920,
                }}
              >
                <Scene />
                <Tick index={i} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle, transparent 20%, ${INK} 75%)`,
          opacity: v.iris,
        }}
      />
    </AbsoluteFill>
  );
};

/** Kinetic captions: one to four words, each landing when it is spoken. */
const Captions: React.FC = () => {
  const frame = useCurrentFrame() + STATIONS[1].from;
  const page = pages.find((p) => frame >= p.from && frame < p.to);
  if (!page) return null;
  const chars = page.words.reduce((n, w) => n + w.text.length + 1, 0);
  const size = chars <= 11 ? 128 : chars <= 16 ? 108 : chars <= 21 ? 90 : 76;
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 1420,
        height: 230,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: size * 0.1,
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      {page.words.map((w) => {
        const t = frame - w.from;
        const strong = STRONG.has(w.text);
        const spoken = t >= -1;
        return (
          <span
            key={w.from + w.text}
            style={{
              padding: `0 ${size * 0.17}px ${size * 0.1}px`,
              borderRadius: size * 0.26,
              color: "white",
              opacity: spoken ? 1 : 0,
              background: strong ? BRAND : undefined,
              textShadow: strong
                ? undefined
                : "0 6px 30px #000, 0 2px 8px #000",
              scale: String(
                interpolate(
                  t,
                  [-1, 3, 7],
                  [0.5, strong ? 1.16 : 1.06, 1],
                  clamp,
                ),
              ),
              translate: `0px ${interpolate(t, [-1, 5], [50, 0], { ...clamp, easing: out })}px`,
              rotate: `${strong ? interpolate(t, [-1, 6], [-7, 0], clamp) : 0}deg`,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [0, 18], [0, 130], { ...clamp, easing: out });
  const line = (d: number) => (1 - ramp(f, d, 16)) * 190;
  const price = 40;
  const tag = pop(f, price, 9);
  return (
    <AbsoluteFill
      style={{
        clipPath: `circle(${open}% at 50% 45%)`,
        background: `radial-gradient(circle at 50% 30%, #3B1687 0%, transparent 60%), radial-gradient(circle at 50% 105%, #7A0C28 0%, transparent 50%), ${INK}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 150,
          textAlign: "center",
        }}
      >
        {["MASTER PHONE", "BLIDA"].map((w, i) => (
          <div key={w} style={{ height: i ? 190 : 142, overflow: "hidden" }}>
            <div
              style={{
                ...en,
                fontSize: i ? 200 : 122,
                lineHeight: i ? "190px" : "142px",
                color: i ? RED : "white",
                translate: `0px ${line(6 + i * 5)}px`,
              }}
            >
              {w}
            </div>
          </div>
        ))}
      </div>
      <Phone3D
        label
        width={440}
        ry={
          interpolate(f, [4, 40], [200, -14], { ...clamp, easing: out }) +
          Math.sin(f / 20) * 6
        }
        rx={6}
        rz={4}
        sweep={interpolate(f, [56, 86], [0, 1], clamp)}
        style={{ left: 110, top: 560 }}
      />
      <PriceTag
        scale={tag * 0.92}
        swing={8 * Math.exp(-(f - price) / 16) * Math.cos((f - price) / 3.4)}
        style={{ right: 20, top: 590 }}
      />
      <div style={{ position: "absolute", right: 50, top: 920, width: 430 }}>
        {[
          ["16 / 512", "GB"],
          ["92%", "الحالة"],
        ].map(([a, b], i) => {
          const p = pop(f, 52 + i * 7);
          return (
            <div
              key={a}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 22,
                height: 150,
                marginBottom: 28,
                borderRadius: 36,
                background: "rgba(255,255,255,0.08)",
                border: `4px solid ${i ? RED : VIOLET}`,
                scale: String(p),
              }}
            >
              <span style={{ ...en, fontSize: 76 }}>{a}</span>
              <span style={{ ...(i ? ar : en), fontSize: 50, color: LILAC }}>
                {b}
              </span>
            </div>
          );
        })}
      </div>
      <div
        style={{
          ...en,
          position: "absolute",
          left: 90,
          right: 90,
          top: 1580,
          textAlign: "center",
          fontSize: 78,
          padding: "26px 0 28px",
          borderRadius: 40,
          background: BRAND,
          scale: String(pop(f, 28)),
        }}
      >
        HONOR MAGIC 6 PRO
      </div>
    </AbsoluteFill>
  );
};

type Cue = [file: string, frame: number, volume: number];
const price = at(11.25);
const SFX: Cue[] = [
  ["whoosh", 0, 0.3],
  ["hit", 1, 0.3],
  ["hit", price, 0.3],
  ["ding", price + 3, 0.12],
  ...STATIONS.slice(1).map((s): Cue => ["whoosh", s.from - 9, 0.3]),
  ...[
    4.15, 4.65, 5.6, 7.45, 14.15, 19.57, 20.47, 23.17, 26.8, 30.92, 31.9, 32.6,
    38.47, 40.94, 64.0, 64.75, 66.8, 67.0, 67.15, 67.3, 90.46, 100.23, 100.75,
  ].map((s): Cue => ["pop", at(s), 0.2]),
  ["hit", at(35.8) + 4, 0.3],
  ["shutter", at(55.1), 0.3],
  ["buzz", at(72.15), 0.07],
  ["hit", at(73.57), 0.2],
  ["ding", at(86.36), 0.13],
  ["ding", at(89.56), 0.1],
  ["hit", at(93.74), 0.2],
  ["ding", at(102.3), 0.1],
  ["whoosh", byeFrom - 4, 0.35],
  ["whoosh", talkFrames - 4, 0.3],
  ["hit", talkFrames + 6, 0.3],
  ["ding", talkFrames + 42, 0.14],
];
const LENGTH: Record<string, number> = {
  whoosh: 16,
  hit: 21,
  pop: 4,
  ding: 15,
  buzz: 9,
  shutter: 5,
};

export const Magic6: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 20% 10%, #2B1163 0%, transparent 50%), radial-gradient(circle at 90% 90%, #4A0A1E 0%, transparent 45%), ${INK}`,
      }}
    >
      <Sequence name="Board" durationInFrames={talkFrames + 20}>
        <World />
      </Sequence>
      <Sequence
        name="Captions"
        from={STATIONS[1].from}
        durationInFrames={talkFrames - STATIONS[1].from}
      >
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, transparent 68%, rgba(7,4,14,0.9) 84%)",
          }}
        />
        <Captions />
      </Sequence>
      <Sequence name="End card" from={talkFrames} durationInFrames={END_FRAMES}>
        <EndCard />
      </Sequence>
      <Audio name="Original voice" src={staticFile("magic6/voice.wav")} />
      {SFX.map(([file, from, volume], i) => (
        <Sequence
          key={i}
          from={from}
          durationInFrames={LENGTH[file]}
          layout="none"
        >
          <Audio src={staticFile(`sfx/${file}.wav`)} volume={volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
