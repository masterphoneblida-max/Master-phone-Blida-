import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CAIRO, FONT } from "../fonts";
import { at, chapter } from "./timeline";
import {
  BRAND,
  clamp,
  Dim,
  INK,
  Leave,
  LILAC,
  out,
  Pill,
  RED,
  usePop,
  VIOLET,
} from "./ui";

const ar = {
  fontFamily: CAIRO,
  fontWeight: 900,
  color: "white",
  textAlign: "center",
  lineHeight: 1.25,
} as const;
const center = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
} as const;

// ---------- Hook ----------
const Slam: React.FC<{
  readonly text: string;
  readonly src: number;
  readonly size: number;
  readonly box?: boolean;
}> = ({ text, src, size, box }) => {
  const frame = useCurrentFrame();
  const t = frame - Math.max(0, at(src) - 2);
  return (
    <div
      dir="auto"
      style={{
        ...ar,
        fontSize: size,
        lineHeight: 1.2,
        padding: box ? "0 44px 14px" : 0,
        borderRadius: 30,
        background: box ? BRAND : undefined,
        whiteSpace: "nowrap",
        opacity: interpolate(t, [0, 2], [0, 1], clamp),
        scale: String(
          interpolate(t, [0, 7], [1.9, 1], { ...clamp, easing: out }),
        ),
        textShadow: box
          ? undefined
          : "0 6px 0 rgba(8,5,15,0.9), 0 10px 40px rgba(8,5,15,0.9)",
      }}
    >
      {text}
    </div>
  );
};

const HookPage: React.FC<{
  readonly from: number;
  readonly to: number;
  readonly children: React.ReactNode;
}> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  return (
    <AbsoluteFill
      style={{ ...center, justifyContent: "flex-end", paddingBottom: 330 }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const two = at(20.1) - 2;
  const three = at(22.1) - 2;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, transparent 35%, rgba(8,5,15,0.92) 78%)`,
        }}
      />
      <HookPage from={0} to={two}>
        <Slam text="أقوى الهواتف" src={18.56} size={138} />
        <Slam text="في العالم" src={19.28} size={180} box />
      </HookPage>
      <HookPage from={two} to={three}>
        <Slam text="ونجمو نقولو" src={20.15} size={90} />
        <Slam text="هاتف من" src={20.88} size={170} />
        <Slam text="المستقبل" src={21.32} size={176} box />
      </HookPage>
      <HookPage from={three} to={999}>
        <Slam text="HONOR" src={22.2} size={130} />
        <Slam text="MAGIC 8 PRO" src={22.52} size={126} box />
      </HookPage>
      {/* opening flash */}
      <AbsoluteFill
        style={{
          background: BRAND,
          opacity: interpolate(frame, [0, 6], [0.45, 0], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Trade-in ----------
const PhoneBack: React.FC<{
  readonly color: string;
  readonly label: string;
}> = ({ color, label }) => (
  <div style={{ ...center, gap: 26 }}>
    <svg width={320} height={620} viewBox="0 0 320 620">
      <rect
        x="6"
        y="6"
        width="308"
        height="608"
        rx="54"
        fill="#171023"
        stroke={color}
        strokeWidth="9"
      />
      <circle
        cx="160"
        cy="160"
        r="106"
        fill={INK}
        stroke={color}
        strokeWidth="9"
      />
      {[
        [122, 128],
        [198, 128],
        [160, 196],
      ].map(([x, y]) => (
        <circle
          key={x + "-" + y}
          cx={x}
          cy={y}
          r="27"
          fill="#1F1633"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="4"
        />
      ))}
    </svg>
    <div style={{ ...ar, fontSize: 62, whiteSpace: "nowrap" }}>{label}</div>
  </div>
);

export const Exchange: React.FC<{ readonly start: number }> = ({ start }) => {
  const frame = useCurrentFrame() + start;
  const a = interpolate(frame, [start + 4, start + 20], [0, 1], {
    ...clamp,
    easing: out,
  });
  const b = interpolate(frame, [at(17.45), at(17.45) + 16], [0, 1], {
    ...clamp,
    easing: out,
  });
  return (
    <Leave>
      <Dim />
      <AbsoluteFill style={{ ...center, paddingTop: 250, gap: 60 }}>
        <Pill delay={2} style={{ fontSize: 84 }}>
          سيرفيس إيشانج
        </Pill>
        <div style={{ position: "relative", width: 1080, height: 760 }}>
          <div
            style={{
              position: "absolute",
              left: 90,
              translate: `${(1 - a) * -500}px 0px`,
              opacity: 1 - 0.55 * b,
              scale: String(1 - 0.08 * b),
            }}
          >
            <PhoneBack color={LILAC} label="MAGIC 6 PRO" />
          </div>
          <div
            style={{
              position: "absolute",
              right: 90,
              translate: `${(1 - b) * 600}px 0px`,
              scale: String(0.9 + 0.14 * b),
            }}
          >
            <PhoneBack color={RED} label="MAGIC 8 PRO" />
          </div>
          <svg
            width={200}
            height={120}
            viewBox="0 0 200 120"
            style={{ position: "absolute", left: 440, top: 250 }}
          >
            <path
              d="M14 60 H176 M128 14 L178 60 L128 106"
              fill="none"
              stroke="white"
              strokeWidth="20"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - b}
              opacity={b > 0 ? 1 : 0}
            />
          </svg>
        </div>
      </AbsoluteFill>
    </Leave>
  );
};

// ---------- What the customer gives an opinion on ----------
const Topic: React.FC<{
  readonly text: string;
  readonly n: number;
  readonly delay: number;
}> = ({ text, n, delay }) => {
  const p = usePop(delay);
  return (
    <div
      dir="rtl"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 36,
        width: 800,
        padding: "22px 40px 26px",
        borderRadius: 40,
        background: "rgba(255,255,255,0.08)",
        border: `4px solid ${n % 2 ? VIOLET : RED}`,
        opacity: Math.min(1, p * 2),
        translate: `${(1 - p) * 300}px 0px`,
      }}
    >
      <div
        style={{
          ...ar,
          fontSize: 64,
          width: 110,
          height: 110,
          lineHeight: "104px",
          borderRadius: 30,
          background: BRAND,
        }}
      >
        {n}
      </div>
      <div style={{ ...ar, fontSize: 92 }}>{text}</div>
    </div>
  );
};

export const Topics: React.FC = () => {
  const s = chapter("topics").from;
  return (
    <Leave>
      <Dim />
      <AbsoluteFill style={{ ...center, paddingTop: 290, gap: 44 }}>
        <div dir="rtl" style={{ ...ar, fontSize: 120 }}>
          رأي الزبون
        </div>
        <Topic n={1} text="السعر" delay={at(26.75) - s} />
        <Topic n={2} text="المعاملة" delay={at(27.38) - s} />
        <Topic n={3} text="الإيشانج" delay={at(28.3) - s} />
      </AbsoluteFill>
    </Leave>
  );
};

// ---------- Small cards on top of the footage ----------
const Pin = () => (
  <svg width={54} height={66} viewBox="0 0 54 66">
    <path
      d="M27 64C27 64 50 41 50 26A23 23 0 1 0 4 26C4 41 27 64 27 64Z"
      fill="white"
    />
    <circle cx="27" cy="26" r="10" fill={RED} />
  </svg>
);

const Top: React.FC<{
  readonly children: React.ReactNode;
  readonly top?: number;
}> = ({ children, top = 250 }) => (
  <Leave>
    <AbsoluteFill style={{ ...center, paddingTop: top, gap: 24 }}>
      {children}
    </AbsoluteFill>
  </Leave>
);

export const Place: React.FC<{ readonly text: string }> = ({ text }) => (
  <Top>
    <Pill
      style={{ fontSize: 72, display: "flex", gap: 24, alignItems: "center" }}
    >
      <Pin />
      {text}
    </Pill>
  </Top>
);

export const BrandSlam: React.FC = () => {
  const p = usePop(0, 11);
  const q = usePop(5, 11);
  return (
    <Top top={230}>
      <div
        style={{
          padding: "26px 60px 30px",
          borderRadius: 40,
          background: "rgba(8,5,15,0.9)",
          border: `5px solid ${VIOLET}`,
          scale: String(p),
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          color: "white",
          lineHeight: 1.08,
        }}
      >
        <div style={{ fontSize: 104 }}>MASTER PHONE</div>
        <div
          style={{
            fontSize: 104,
            scale: String(q),
            backgroundImage: `linear-gradient(100deg, ${LILAC}, ${RED})`,
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          BLIDA
        </div>
      </div>
    </Top>
  );
};

export const PhoneCard: React.FC = () => {
  const p = usePop(0);
  const s = at(66.8);
  return (
    <Top top={220}>
      <div
        style={{
          width: 900,
          padding: "36px 40px 44px",
          borderRadius: 48,
          background: "rgba(8,5,15,0.92)",
          border: `5px solid ${RED}`,
          translate: `0px ${(1 - p) * -500}px`,
          ...center,
          gap: 18,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 54,
            letterSpacing: 16,
            color: LILAC,
          }}
        >
          HONOR
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 112,
            lineHeight: 1,
            color: "white",
            whiteSpace: "nowrap",
          }}
        >
          MAGIC 8 PRO
        </div>
        <Pill delay={at(67.75) - s} style={{ fontSize: 66, marginTop: 14 }}>
          النسخة العالمية
        </Pill>
      </div>
    </Top>
  );
};

// ---------- Chinese keyboard vs. global version ----------
const ROWS = [
  ["你", "好", "中", "文", "手", "机"],
  ["拼", "音", "大", "小", "人", "天"],
  ["上", "下", "左", "右", "日", "月"],
];

export const Keyboard: React.FC<{ readonly start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const cross = at(75.5) - start;
  const shake =
    frame > cross && frame < cross + 12 ? Math.sin(frame * 2.4) * 14 : 0;
  const draw = (d: number) =>
    interpolate(frame, [cross + d, cross + d + 8], [1, 0], {
      ...clamp,
      easing: out,
    });
  return (
    <Leave>
      <Dim />
      <AbsoluteFill style={{ ...center, paddingTop: 290, gap: 56 }}>
        <Pill style={{ fontSize: 84 }}>النسخة الصينية</Pill>
        <div style={{ position: "relative", translate: `${shake}px 0px` }}>
          <div
            style={{
              ...center,
              gap: 18,
              padding: 30,
              borderRadius: 44,
              background: "#171023",
              border: "4px solid rgba(255,255,255,0.18)",
            }}
          >
            {ROWS.map((row, r) => (
              <div key={row[0]} style={{ display: "flex", gap: 18 }}>
                {row.map((k, c) => {
                  const i = interpolate(
                    frame,
                    [6 + (r * 6 + c) * 1.5, 14 + (r * 6 + c) * 1.5],
                    [0, 1],
                    { ...clamp, easing: out },
                  );
                  return (
                    <div
                      key={k}
                      style={{
                        width: 124,
                        height: 150,
                        borderRadius: 24,
                        background: "rgba(255,255,255,0.1)",
                        color: "white",
                        fontSize: 72,
                        lineHeight: "150px",
                        textAlign: "center",
                        fontFamily: "'WenQuanYi Zen Hei Mono', sans-serif",
                        opacity: i,
                        scale: String(0.6 + 0.4 * i),
                      }}
                    >
                      {k}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <svg
            viewBox="0 0 900 560"
            style={{ position: "absolute", inset: 0 }}
            width="100%"
            height="100%"
          >
            {["M120 60 L780 500", "M780 60 L120 500"].map((d, i) => (
              <path
                key={d}
                d={d}
                stroke={RED}
                strokeWidth="40"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1.2"
                strokeDashoffset={draw(i * 5)}
                opacity={frame > cross + i * 5 ? 1 : 0}
              />
            ))}
          </svg>
        </div>
      </AbsoluteFill>
    </Leave>
  );
};

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(3);
  const tick = interpolate(frame, [24, 36], [1, 0], { ...clamp, easing: out });
  return (
    <Leave>
      <Dim />
      <AbsoluteFill style={{ ...center, paddingTop: 290, gap: 60 }}>
        <Pill style={{ fontSize: 92 }}>النسخة العالمية</Pill>
        <svg
          width={620}
          height={620}
          viewBox="0 0 200 200"
          style={{ scale: String(p) }}
          fill="none"
        >
          <g stroke={LILAC} strokeWidth="4">
            <circle cx="100" cy="100" r="84" fill="#171023" />
            {[0, 30, 60].map((o) => {
              const rx = Math.abs(
                84 * Math.cos((((frame * 1.6 + o * 3) % 180) * Math.PI) / 180),
              );
              return <ellipse key={o} cx="100" cy="100" rx={rx} ry="84" />;
            })}
            <path d="M16 100H184M28 58H172M28 142H172" />
          </g>
          <circle cx="152" cy="152" r="36" fill={RED} />
          <path
            d="M135 153 L148 166 L170 140"
            stroke="white"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1.2"
            strokeDashoffset={tick}
            opacity={frame > 24 ? 1 : 0}
          />
        </svg>
      </AbsoluteFill>
    </Leave>
  );
};

// ---------- Review, gift, end card ----------
export const Quote: React.FC<{ readonly lines: string[] }> = ({ lines }) => {
  const p = usePop(0);
  return (
    <Top top={210}>
      <div
        dir="rtl"
        style={{
          position: "relative",
          padding: "50px 70px 44px",
          borderRadius: 48,
          background: "rgba(8,5,15,0.92)",
          borderRight: `16px solid ${RED}`,
          scale: String(0.7 + 0.3 * p),
          opacity: Math.min(1, p * 2),
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -50,
            right: 50,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 200,
            lineHeight: 1,
            height: 90,
            color: VIOLET,
          }}
        >
          ”
        </div>
        {lines.map((l) => (
          <div key={l} style={{ ...ar, fontSize: 96, whiteSpace: "nowrap" }}>
            {l}
          </div>
        ))}
        <div style={{ ...ar, fontWeight: 700, fontSize: 46, color: LILAC }}>
          كلام الزبون
        </div>
      </div>
    </Top>
  );
};

export const Gift: React.FC = () => {
  const p = usePop(0, 10);
  const frame = useCurrentFrame();
  const lid = interpolate(frame, [12, 24], [0, -46], { ...clamp, easing: out });
  return (
    <Top top={190}>
      <div
        dir="rtl"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 50,
          padding: "34px 60px 40px",
          borderRadius: 48,
          background: "rgba(8,5,15,0.92)",
          border: `5px solid ${VIOLET}`,
          scale: String(p),
        }}
      >
        <svg
          width={230}
          height={270}
          viewBox="0 0 230 270"
          style={{ rotate: `${Math.sin(frame / 7) * 3}deg` }}
        >
          <rect x="25" y="120" width="180" height="140" rx="16" fill={VIOLET} />
          <rect x="98" y="120" width="34" height="140" fill={RED} />
          <g transform={`translate(0 ${lid}) rotate(${lid / 5} 115 100)`}>
            <rect x="12" y="82" width="206" height="48" rx="12" fill={LILAC} />
            <rect x="98" y="82" width="34" height="48" fill={RED} />
            <path
              d="M115 80C80 20 30 40 60 72C75 84 115 80 115 80C115 80 155 84 170 72C200 40 150 20 115 80Z"
              fill="none"
              stroke={RED}
              strokeWidth="14"
            />
          </g>
        </svg>
        <div>
          <div style={{ ...ar, fontSize: 110 }}>هدية</div>
          <div style={{ ...ar, fontSize: 84, color: LILAC }}>AirPod</div>
        </div>
      </div>
    </Top>
  );
};

export const EndCard: React.FC<{ readonly price: string }> = ({ price }) => {
  const frame = useCurrentFrame();
  const m = usePop(2, 11);
  const line = (d: number) =>
    interpolate(frame, [d, d + 14], [200, 0], { ...clamp, easing: out });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 30%, #35137A 0%, transparent 60%), radial-gradient(circle at 50% 100%, #6B0A22 0%, transparent 50%), ${INK}`,
        ...center,
        paddingTop: 300,
      }}
    >
      <div
        style={{
          width: 290,
          height: 290,
          borderRadius: 80,
          background: BRAND,
          scale: String(m),
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 210,
          lineHeight: "290px",
          textAlign: "center",
          color: "white",
          marginBottom: 60,
        }}
      >
        M
      </div>
      {["MASTER", "PHONE", "BLIDA"].map((w, i) => (
        <div key={w} style={{ overflow: "hidden", height: 178 }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 176,
              lineHeight: "178px",
              color: i === 2 ? RED : "white",
              translate: `0px ${line(8 + i * 4)}px`,
            }}
          >
            {w}
          </div>
        </div>
      ))}
      <Pill delay={26} style={{ marginTop: 70, fontSize: 68 }}>
        سيرفيس إيشانج
      </Pill>
      <div
        dir="rtl"
        style={{
          ...ar,
          marginTop: 50,
          fontSize: 60,
          opacity: interpolate(frame, [34, 44], [0, 1], clamp),
        }}
      >
        <bdi dir="ltr">HONOR MAGIC 8 PRO</bdi>
        <div style={{ color: LILAC }}>النسخة العالمية</div>
        {price ? <div style={{ fontSize: 96 }}>{price}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
