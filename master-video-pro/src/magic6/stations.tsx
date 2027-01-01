import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { at, byeFrom, chapter } from "./timeline";
import {
  ar,
  BRAND,
  clamp,
  en,
  Footage,
  Glass,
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

const wave = (frame: number, period: number, size: number) =>
  Math.sin(frame / period) * size;

const Draw: React.FC<{
  readonly d: string;
  readonly p: number;
  readonly color?: string;
  readonly width?: number;
}> = ({ d, p, color = "white", width = 14 }) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
    pathLength={1}
    strokeDasharray="1 1.2"
    strokeDashoffset={1 - p}
    opacity={p > 0.01 ? 1 : 0}
  />
);

const LensIcon: React.FC<{ readonly size: number; readonly spin: number }> = ({
  size,
  spin,
}) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <circle
      cx="60"
      cy="60"
      r="54"
      fill="#140B28"
      stroke="white"
      strokeWidth="7"
    />
    <circle cx="60" cy="60" r="38" fill="none" stroke={LILAC} strokeWidth="4" />
    <g transform={`rotate(${spin} 60 60)`} fill={VIOLET}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path
          key={a}
          d="M60 30 L84 46 L66 54 Z"
          transform={`rotate(${a} 60 60)`}
        />
      ))}
    </g>
    <circle cx="60" cy="60" r="13" fill={RED} />
    <circle cx="48" cy="44" r="6" fill="white" opacity="0.8" />
  </svg>
);

const PhoneIcon: React.FC<{ readonly size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
    <rect
      x="30"
      y="6"
      width="60"
      height="108"
      rx="14"
      fill="#140B28"
      stroke="white"
      strokeWidth="7"
    />
    <rect x="48" y="16" width="24" height="7" rx="3.5" fill="white" />
    <path
      d="M44 62 L56 74 L78 48"
      stroke={RED}
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const HeartIcon: React.FC<{
  readonly size: number;
  readonly beat?: number;
}> = ({ size, beat = 1 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    style={{ scale: String(beat) }}
  >
    <path
      d="M60 104 C12 70 8 46 16 32 C26 14 50 14 60 36 C70 14 94 14 104 32 C112 46 108 70 60 104Z"
      fill={RED}
      stroke="white"
      strokeWidth="6"
      strokeLinejoin="round"
    />
  </svg>
);

// 1 ---------- Hook: the real phone flies in, price tag drops ----------
const Hook = () => {
  const f = useCurrentFrame();
  const spin = interpolate(f, [0, 20], [-250, -16], { ...clamp, easing: out });
  const price = at(11.25);
  const tag = pop(f, price, 9);
  const slam = (from: number) =>
    interpolate(f, [from, from + 6], [1.7, 1], { ...clamp, easing: out });
  const show = (from: number) =>
    interpolate(f, [from, from + 2], [0, 1], clamp);
  return (
    <>
      <svg width={1080} height={1400} style={{ position: "absolute", top: 40 }}>
        {[330, 430, 540].map((r, i) => (
          <circle
            key={r}
            cx="540"
            cy="620"
            r={r * ramp(f, 2 + i * 3, 20)}
            fill="none"
            stroke={i % 2 ? RED : VIOLET}
            strokeWidth={i === 1 ? 10 : 4}
            strokeDasharray={i === 1 ? "160 90" : "8 26"}
            transform={`rotate(${f * (i % 2 ? -0.9 : 0.6)} 540 620)`}
            opacity="0.8"
          />
        ))}
      </svg>
      <Phone3D
        label
        width={470}
        ry={spin + wave(f, 22, 7)}
        rx={8 + wave(f, 30, 3)}
        rz={-6}
        sweep={interpolate(f, [18, 40], [0, 1], clamp)}
        style={{ left: 305, top: 170 }}
      />
      <PriceTag
        scale={tag}
        swing={
          (1 - Math.min(1, tag)) * 30 +
          9 * Math.exp(-(f - price) / 14) * Math.cos((f - price) / 3.2)
        }
        style={{ right: 30, top: 300 }}
      />
      <div
        dir="rtl"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1230,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            ...ar,
            fontSize: 168,
            lineHeight: 1.2,
            scale: String(slam(0)),
            textShadow: "0 10px 50px #000",
          }}
        >
          أحسن كاليتي
        </div>
        <div
          style={{
            ...ar,
            fontSize: 124,
            lineHeight: 1.25,
            padding: "0 46px 14px",
            borderRadius: 34,
            background: BRAND,
            opacity: show(at(10.82)),
            scale: String(slam(at(10.82))),
          }}
        >
          في فئة 10 ملايين
        </div>
      </div>
    </>
  );
};

// 2 ---------- Two cities, one road to Blida ----------
const City: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly name: string;
  readonly p: number;
  readonly color: string;
  readonly big?: boolean;
}> = ({ x, y, name, p, color, big }) => (
  <div
    style={{
      position: "absolute",
      left: x - 220,
      top: y - 130,
      width: 440,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      scale: String(p),
      transformOrigin: "50% 60%",
    }}
  >
    <svg width={big ? 110 : 84} height={big ? 130 : 100} viewBox="0 0 54 66">
      <path
        d="M27 64C27 64 50 41 50 26A23 23 0 1 0 4 26C4 41 27 64 27 64Z"
        fill={color}
        stroke="white"
        strokeWidth="3"
      />
      <circle cx="27" cy="26" r="9" fill="white" />
    </svg>
    <div
      style={{ ...ar, fontSize: big ? 84 : 60, textShadow: "0 6px 24px #000" }}
    >
      {name}
    </div>
  </div>
);

const Welcome = () => {
  const f = useCurrentFrame();
  const c = chapter("welcome");
  const a = at(4.15);
  const b = at(4.65);
  const d = at(5.6);
  const model = pop(f, at(7.45));
  return (
    <>
      <Glass style={{ left: 60, top: 190, width: 960, height: 560 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            opacity: 1 - ramp(f, a - 5, 7),
            scale: String(1 + 0.3 * ramp(f, a - 5, 7)),
          }}
        >
          <div style={{ ...en, fontSize: 110 }}>MASTER PHONE</div>
          <div style={{ ...en, fontSize: 170, color: RED }}>BLIDA</div>
        </div>
        <svg width={960} height={560} style={{ position: "absolute" }}>
          <Draw
            d="M780 200 C640 110 420 240 260 360"
            p={ramp(f, a + 6, 34)}
            color={VIOLET}
          />
          <Draw
            d="M700 440 C560 500 420 470 260 380"
            p={ramp(f, b + 6, 30)}
            color={RED}
          />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx="250"
              cy="370"
              r={interpolate((f - d + i * 14) % 42, [0, 42], [10, 130], clamp)}
              fill="none"
              stroke={LILAC}
              strokeWidth="5"
              opacity={f > d ? 1 - ((f - d + i * 14) % 42) / 42 : 0}
            />
          ))}
        </svg>
        <City x={790} y={160} name="سطيف" p={pop(f, a)} color={VIOLET} />
        <City x={700} y={430} name="سوق أهراس" p={pop(f, b)} color={RED} />
        <City x={250} y={330} name="البليدة" p={pop(f, d)} color={RED} big />
      </Glass>
      <Footage
        file="screen"
        from={c.from}
        to={c.to}
        style={{ left: 110, top: 800, width: 860, height: 560 }}
      />
      <div
        style={{
          ...en,
          position: "absolute",
          left: 150,
          width: 780,
          textAlign: "center",
          top: 1180,
          fontSize: 84,
          padding: "22px 0 24px",
          background: BRAND,
          borderRadius: 32,
          scale: String(model),
          rotate: `${(1 - model) * -12}deg`,
        }}
      >
        MAGIC 6 PRO
      </div>
    </>
  );
};

// 3 ---------- The question: camera, phone, service ----------
const Tile: React.FC<{
  readonly x: number;
  readonly from: number;
  readonly label: string;
  readonly children: ReactNode;
}> = ({ x, from, label, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, from);
  const lit = f >= from;
  return (
    <Glass
      glow={lit ? RED : LILAC}
      style={{
        left: x,
        top: 960,
        width: 300,
        height: 390,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        opacity: lit ? 1 : 0.35,
        translate: `0px ${lit ? (1 - p) * 60 : 0}px`,
        scale: String(lit ? 0.9 + 0.1 * p : 0.9),
      }}
    >
      {children}
      <div style={{ ...ar, fontSize: 58 }}>{label}</div>
    </Glass>
  );
};

const Opinion = () => {
  const f = useCurrentFrame();
  const c = chapter("opinion");
  const q = pop(f, at(14.15), 9);
  return (
    <>
      <Footage
        file="hold"
        from={c.from}
        to={c.to}
        style={{ left: 60, top: 200, width: 960, height: 690 }}
      />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 250,
          scale: String(q),
          rotate: `${wave(f, 9, 5)}deg`,
        }}
      >
        <div
          style={{
            ...ar,
            width: 260,
            height: 260,
            lineHeight: "230px",
            borderRadius: 130,
            background: BRAND,
            border: "8px solid white",
            fontSize: 200,
            textAlign: "center",
          }}
        >
          ؟
        </div>
      </div>
      <Tile x={60} from={at(23.17)} label="المعاملة">
        <HeartIcon size={190} beat={1 + Math.max(0, wave(f, 5, 0.07))} />
      </Tile>
      <Tile x={390} from={at(20.47)} label="التيليفون">
        <PhoneIcon size={190} />
      </Tile>
      <Tile x={720} from={at(19.57)} label="الكاميرا">
        <LensIcon size={190} spin={f * 3} />
      </Tile>
    </>
  );
};

// 4 ---------- The customer: a chat that fills up ----------
const Bubble: React.FC<{
  readonly y: number;
  readonly from: number;
  readonly children: ReactNode;
  readonly strong?: boolean;
}> = ({ y, from, children, strong }) => {
  const p = pop(useCurrentFrame(), from);
  return (
    <div
      dir="rtl"
      style={{
        ...ar,
        position: "absolute",
        right: 50,
        top: y,
        fontSize: 72,
        padding: "20px 46px 26px",
        borderRadius: "44px 10px 44px 44px",
        background: strong ? BRAND : "rgba(255,255,255,0.14)",
        scale: String(p),
        transformOrigin: "100% 0%",
        display: "flex",
        alignItems: "center",
        gap: 24,
      }}
    >
      {children}
    </div>
  );
};

const Client = () => {
  const f = useCurrentFrame();
  const c = chapter("client");
  const id = pop(f, at(26.8));
  const typing = f < at(30.92);
  const hello = pop(f, at(25.4));
  return (
    <>
      <Footage
        file="back"
        from={c.from}
        to={c.to}
        style={{ left: 60, top: 200, width: 420, height: 580 }}
      />
      <Glass
        glow={RED}
        style={{
          left: 520,
          top: 200,
          width: 500,
          height: 580,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            ...ar,
            width: 210,
            height: 210,
            lineHeight: "180px",
            fontSize: 130,
            textAlign: "center",
            borderRadius: 105,
            background: BRAND,
            border: "7px solid white",
            scale: String(hello),
          }}
        >
          ع
        </div>
        <div style={{ ...ar, fontSize: 92, opacity: Math.min(1, id) }}>
          العياشي
        </div>
        <div
          style={{
            ...ar,
            fontSize: 58,
            color: LILAC,
            opacity: ramp(f, at(27.64), 8),
          }}
        >
          من سطيف
        </div>
      </Glass>
      <Glass style={{ left: 60, top: 830, width: 960, height: 520 }}>
        {typing ? (
          <div
            style={{
              position: "absolute",
              right: 60,
              top: 70,
              display: "flex",
              gap: 18,
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  background: LILAC,
                  translate: `0px ${Math.sin(f / 3 + i) * 12}px`,
                }}
              />
            ))}
          </div>
        ) : null}
        <Bubble y={40} from={at(30.92)}>
          تيليفون ربي يبارك
        </Bubble>
        <Bubble y={200} from={at(31.9)}>
          جيت لهنا
        </Bubble>
        <Bubble y={360} from={at(32.6)} strong>
          نصحني خويا
          <svg width={70} height={70} viewBox="0 0 60 60" fill="none">
            <path
              d="M30 6a18 18 0 0 0-10 33v7h20v-7A18 18 0 0 0 30 6ZM22 54h16"
              stroke="white"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Bubble>
      </Glass>
    </>
  );
};

// 5 ---------- Convinced: stamp, then the service ----------
const Convinced = () => {
  const f = useCurrentFrame();
  const stamp = at(35.8);
  const p = interpolate(f, [stamp, stamp + 7], [2.6, 1], {
    ...clamp,
    easing: out,
  });
  const shake = f > stamp + 5 && f < stamp + 16 ? Math.sin(f * 2.5) * 8 : 0;
  const service = pop(f, at(38.47));
  const care = pop(f, at(40.94));
  return (
    <>
      <div
        style={{ position: "absolute", inset: 0, translate: `${shake}px 0px` }}
      >
        <Phone3D
          width={400}
          ry={26 + wave(f, 26, 8)}
          rx={6}
          rz={5}
          sweep={interpolate(f, [stamp, stamp + 24], [0, 1], clamp)}
          style={{ left: 90, top: 210 }}
        />
        <div
          style={{
            position: "absolute",
            left: 480,
            top: 360,
            width: 540,
            height: 540,
            opacity: interpolate(f, [stamp, stamp + 3], [0, 1], clamp),
            scale: String(p),
            rotate: "-10deg",
          }}
        >
          <svg width={540} height={540} viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="92"
              fill={INK}
              stroke={RED}
              strokeWidth="9"
            />
            <circle
              cx="100"
              cy="100"
              r="78"
              fill="none"
              stroke={RED}
              strokeWidth="3"
              strokeDasharray="5 6"
            />
            <Draw
              d="M62 82 L92 112 L142 52"
              p={ramp(f, stamp + 5, 10)}
              width={15}
            />
          </svg>
          <div
            style={{
              ...ar,
              position: "absolute",
              left: 0,
              right: 0,
              top: 325,
              fontSize: 104,
              textAlign: "center",
            }}
          >
            اقتنعت
          </div>
        </div>
      </div>
      <Glass
        glow={VIOLET}
        style={{
          left: 60,
          top: 1110,
          width: 960,
          height: 240,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
          scale: String(service),
        }}
      >
        <HeartIcon size={150} beat={1 + Math.max(0, wave(f, 4, 0.1))} />
        <div style={{ position: "relative", width: 620, height: 150 }}>
          {["أحسن معاملة", "يتهلاو فيكم"].map((t, i) => (
            <div
              key={t}
              dir="rtl"
              style={{
                ...ar,
                position: "absolute",
                inset: 0,
                fontSize: 92,
                lineHeight: "140px",
                textAlign: "center",
                opacity: i ? Math.min(1, care) : 1 - Math.min(1, care * 2),
                translate: `0px ${i ? (1 - care) * 70 : care * -70}px`,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </Glass>
    </>
  );
};

// 6 ---------- Camera: an iris opens onto the real lens, counter to 180 MP ----------
const Camera = () => {
  const f = useCurrentFrame();
  const c = chapter("camera");
  const open = ramp(f, at(53.3), 22);
  const n = Math.round(
    interpolate(f, [at(54.3), at(55.1)], [0, 180], { ...clamp, easing: out }),
  );
  const shot = at(55.1);
  const ring = 820;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 130,
          top: 200,
          width: ring,
          height: ring,
          rotate: `${interpolate(f, [c.from - 8, c.from + 30], [-50, 0], { ...clamp, easing: out })}deg`,
        }}
      >
        <svg
          width={ring}
          height={ring}
          viewBox="0 0 400 400"
          style={{ position: "absolute" }}
        >
          <circle
            cx="200"
            cy="200"
            r="196"
            fill="#0D0719"
            stroke={LILAC}
            strokeWidth="6"
          />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={`M200 ${i % 5 ? 14 : 10} V${i % 5 ? 22 : 28}`}
              stroke={i % 5 ? "#ffffff66" : "white"}
              strokeWidth="2.5"
              transform={`rotate(${i * 6 + f * 0.8} 200 200)`}
            />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 82,
            clipPath: `circle(${8 + open * 42}% at 50% 50%)`,
          }}
        >
          <Footage
            file="cam"
            from={c.from}
            to={c.to}
            rampSpeed
            style={{ inset: 0, borderRadius: 999, border: "none" }}
          />
        </div>
        <svg
          width={ring}
          height={ring}
          viewBox="0 0 400 400"
          style={{ position: "absolute", opacity: 1 - open * 0.999 }}
        >
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d="M200 46 L330 118 L212 186 L196 176 Z"
              fill={i % 2 ? "#1B1131" : "#281A48"}
              stroke="#7C3AED88"
              strokeWidth="2"
              transform={`rotate(${i * 51.4 + open * 70} 200 200)`}
            />
          ))}
        </svg>
      </div>
      <svg
        width={1080}
        height={1000}
        style={{ position: "absolute", top: 110 }}
      >
        {[
          "M70 190 V80 H180",
          "M900 80 H1010 V190",
          "M1010 870 V980 H900",
          "M180 980 H70 V870",
        ].map((d) => (
          <Draw
            key={d}
            d={d}
            p={ramp(f, c.from + 8, 12)}
            color={RED}
            width={12}
          />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1090,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 30,
          opacity: interpolate(f, [at(54.3), at(54.3) + 3], [0, 1], clamp),
          scale: String(1 + 0.16 * Math.exp(-Math.abs(f - shot) / 4)),
        }}
      >
        <span style={{ ...en, fontSize: 250, width: 500, textAlign: "right" }}>
          {n}
        </span>
        <span style={{ ...en, fontSize: 130, color: RED }}>MP</span>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "white",
          opacity:
            f >= shot ? interpolate(f, [shot, shot + 7], [0.75, 0], clamp) : 0,
        }}
      />
    </>
  );
};

// 7 ---------- Buying a phone: search, then the phone with its real specs ----------
const Spec: React.FC<{
  readonly side: "left" | "right";
  readonly y: number;
  readonly from: number;
  readonly big: string;
  readonly small: string;
  readonly hot?: boolean;
}> = ({ side, y, from, big, small, hot }) => {
  const f = useCurrentFrame();
  const p = pop(f, from);
  const left = side === "left";
  return (
    <>
      <svg width={1080} height={1400} style={{ position: "absolute" }}>
        <Draw
          d={
            left
              ? `M330 ${y + 70} H420 L470 ${y + 110}`
              : `M750 ${y + 70} H660 L610 ${y + 110}`
          }
          p={ramp(f, from, 10)}
          color={hot ? RED : LILAC}
          width={6}
        />
      </svg>
      <Glass
        glow={hot ? RED : LILAC}
        style={{
          [side]: 30,
          top: y,
          width: 320,
          height: 176,
          borderRadius: 32,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          scale: String(p),
          transformOrigin: left ? "100% 50%" : "0% 50%",
        }}
      >
        <div
          style={{
            ...en,
            fontSize: big.length > 9 ? 42 : big.length > 7 ? 50 : 62,
          }}
        >
          {big}
        </div>
        <div style={{ ...ar, fontSize: 40, color: LILAC }}>{small}</div>
      </Glass>
    </>
  );
};

const Specs = () => {
  const f = useCurrentFrame();
  const c = chapter("specs");
  const second = at(63.5);
  const typed = "نحوّس على تيليفون".slice(
    0,
    Math.max(
      0,
      Math.round(interpolate(f, [at(58.6), at(60.1)], [0, 17], clamp)),
    ),
  );
  const rise = ramp(f, c.from + 10, 26);
  const go = ramp(f, second - 4, 16);
  const all = at(66.8);
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          translate: `0px ${(1 - rise) * 500 + (1 - go) * 210}px`,
        }}
      >
        <Phone3D
          width={430}
          ry={
            interpolate(f, [second - 4, second + 20], [34, 0], {
              ...clamp,
              easing: out,
            }) + wave(f, 24, 9)
          }
          rx={6}
          sweep={interpolate(f, [all, all + 24], [0, 1], clamp)}
          style={{ left: 325, top: 300 }}
        />
      </div>
      <Glass
        glow={RED}
        style={{
          left: 90,
          top: 220,
          width: 900,
          height: 180,
          borderRadius: 90,
          display: "flex",
          alignItems: "center",
          padding: "0 50px",
          boxSizing: "border-box",
          gap: 30,
          opacity: 1 - go,
          translate: `0px ${go * -200}px`,
          direction: "rtl",
        }}
      >
        <svg width={90} height={90} viewBox="0 0 60 60" fill="none">
          <circle cx="26" cy="26" r="18" stroke="white" strokeWidth="7" />
          <path
            d="M40 40 L54 54"
            stroke={RED}
            strokeWidth="9"
            strokeLinecap="round"
          />
        </svg>
        <div style={{ ...ar, fontSize: 82 }}>
          {typed}
          <span style={{ color: RED, opacity: Math.floor(f / 7) % 2 }}>|</span>
        </div>
      </Glass>
      <Spec
        side="right"
        y={330}
        from={at(64.0)}
        big="180 MP"
        small="كاميرا"
        hot
      />
      <Spec
        side="left"
        y={430}
        from={at(64.75)}
        big="Snapdragon 8"
        small="الجيل الثالث"
        hot
      />
      <Spec side="right" y={640} from={all} big="16 GB" small="RAM" />
      <Spec side="left" y={740} from={all + 5} big="512 GB" small="التخزين" />
      <Spec
        side="right"
        y={950}
        from={all + 10}
        big="5600 mAh"
        small="البطارية"
      />
      <Spec
        side="left"
        y={1050}
        from={all + 15}
        big="2800×1280"
        small="الشاشة"
      />
    </>
  );
};

// 8 ---------- Network: bars collapse, then come back ----------
const Network = () => {
  const f = useCurrentFrame();
  const c = chapter("network");
  const bad = at(72.15);
  const fix = at(86.36);
  const fall = ramp(f, bad, 12);
  const back = ramp(f, fix, 18);
  const fixed = f >= fix;
  const shake = f > bad && f < bad + 14 ? Math.sin(f * 2.4) * 16 : 0;
  const color = fixed ? LILAC : f > bad ? RED : "white";
  return (
    <>
      <Glass
        glow={fixed ? VIOLET : RED}
        style={{
          left: 90,
          top: 210,
          width: 900,
          height: 830,
          translate: `${shake}px 0px`,
        }}
      >
        <svg width={900} height={830}>
          {[0, 1, 2, 3, 4].map((i) => {
            const full = 130 + i * 110;
            const weak = i === 0 ? full : 26;
            const grow = ramp(f, c.from + i * 3, 14);
            const level = full * (1 - fall) + weak * fall;
            const h =
              (level + (full - level) * ramp(f, fix + i * 3, 12)) * grow;
            return (
              <g key={i}>
                <rect
                  x={110 + i * 142}
                  y={690 - full}
                  width="104"
                  height={full}
                  rx="24"
                  fill="#ffffff14"
                />
                <rect
                  x={110 + i * 142}
                  y={690 - h}
                  width="104"
                  height={h}
                  rx="24"
                  fill={color}
                />
              </g>
            );
          })}
          <g opacity={fixed ? 1 - back : 1}>
            <Draw
              d="M90 70 L810 760"
              p={ramp(f, at(73.57), 9)}
              color={RED}
              width={34}
            />
          </g>
        </svg>
      </Glass>
      <div
        dir="rtl"
        style={{
          ...ar,
          position: "absolute",
          left: 90,
          width: 900,
          top: 1100,
          fontSize: 112,
          textAlign: "center",
          borderRadius: 40,
          padding: "10px 0 26px",
          background: fixed ? BRAND : "rgba(245,33,63,0.2)",
          border: `6px solid ${fixed ? "white" : RED}`,
          boxSizing: "border-box",
          scale: String(fixed ? 0.8 + 0.2 * pop(f, fix, 9) : pop(f, bad)),
        }}
      >
        {fixed ? "نهاية المشكل ✓" : "مشكل الريزو ✕"}
      </div>
    </>
  );
};

// 9 ---------- Satellite link ----------
const Satellite = () => {
  const f = useCurrentFrame();
  const c = chapter("satellite");
  const s = at(88.85);
  const orbit = interpolate(f, [c.from - 8, c.to + 10], [-0.5, 0.25]);
  const sx = 540 + Math.sin(orbit) * 560;
  const sy = 560 - Math.cos(orbit) * 260;
  const px = 540;
  const py = 1000;
  return (
    <>
      <svg
        width={1080}
        height={1400}
        style={{ position: "absolute", overflow: "visible" }}
      >
        <defs>
          <radialGradient id="earth" cx="0.4" cy="0.2" r="0.9">
            <stop offset="0" stopColor="#7C3AED" />
            <stop offset="1" stopColor="#12082A" />
          </radialGradient>
        </defs>
        {Array.from({ length: 40 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 283) % 1080}
            cy={(i * 167) % 900}
            r={2 + (i % 3) * 1.5}
            fill="white"
            opacity={0.35 + 0.4 * Math.abs(Math.sin(f / 9 + i))}
          />
        ))}
        <circle
          cx="540"
          cy="1900"
          r="820"
          fill="url(#earth)"
          stroke={LILAC}
          strokeWidth="6"
        />
        {[0, 1, 2, 3, 4].map((i) => {
          const t = ((f - s) / 24 + i / 5) % 1;
          return f < s ? null : (
            <circle
              key={i}
              cx={sx + (px - sx) * t}
              cy={sy + (py - sy) * t}
              r={10 + 46 * t}
              fill="none"
              stroke={RED}
              strokeWidth="8"
              opacity={1 - t * 0.7}
            />
          );
        })}
        <path
          d={`M${sx} ${sy} L${px} ${py}`}
          stroke={LILAC}
          strokeWidth="6"
          strokeDasharray="16 18"
          strokeDashoffset={-f * 4}
          opacity={ramp(f, s, 8)}
        />
        <g
          transform={`translate(${sx} ${sy}) rotate(${orbit * 50 - 20}) scale(1.5)`}
        >
          <rect x="-44" y="-40" width="88" height="80" rx="14" fill="#E9E1FF" />
          <rect x="-30" y="-26" width="60" height="22" rx="6" fill={RED} />
          {[-1, 1].map((k) => (
            <g key={k}>
              <rect
                x={k > 0 ? 58 : -198}
                y="-34"
                width="140"
                height="68"
                rx="8"
                fill={VIOLET}
                stroke="white"
                strokeWidth="4"
              />
              <path
                d={`M${k * 105} -34 V34 M${k * 150} -34 V34 M${k * 44} 0 H${k * 58}`}
                stroke="white"
                strokeWidth="4"
              />
            </g>
          ))}
          <path
            d="M0 40 V62 M-26 84 A26 26 0 0 1 26 84"
            stroke="white"
            strokeWidth="8"
            fill="none"
          />
        </g>
      </svg>
      <Phone3D
        width={190}
        ry={-18 + wave(f, 18, 8)}
        rx={14}
        style={{ left: 445, top: 950 }}
      />
      <div
        style={{
          ...ar,
          position: "absolute",
          left: 60,
          top: 1010,
          fontSize: 92,
          padding: "4px 36px 18px",
          borderRadius: 30,
          background: BRAND,
          scale: String(pop(f, at(89.56), 9)),
        }}
      >
        الساتل
      </div>
    </>
  );
};

// 10 ---------- The helper chip, next to the phone's own "about" screen ----------
const Chip = () => {
  const f = useCurrentFrame();
  const c = chapter("chip");
  const on = at(93.74);
  const p = pop(f, on - 4);
  const pulse = (f % 22) / 22;
  const cap = at(97.15);
  const legs = [-120, -60, 0, 60, 120];
  return (
    <>
      <Footage
        file="about"
        from={on - 2}
        to={c.to}
        speed={0.7}
        style={{
          left: 80,
          top: 190,
          width: 920,
          height: 520,
          opacity: ramp(f, on - 14, 12),
          scale: String(0.85 + 0.15 * ramp(f, on - 14, 16)),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 300,
          display: "flex",
          justifyContent: "center",
          opacity: 1 - ramp(f, on - 18, 10),
        }}
      >
        <div
          dir="rtl"
          style={{
            ...ar,
            fontSize: 120,
            padding: "10px 60px 34px",
            background: BRAND,
            borderRadius: 44,
            scale: String(pop(f, at(90.46))),
          }}
        >
          الميزة المهمة
        </div>
      </div>
      <svg
        width={1080}
        height={700}
        viewBox="0 0 1080 700"
        style={{ position: "absolute", top: 700 }}
      >
        <g transform="translate(540 340)">
          {legs.flatMap((o) =>
            [
              `M-170 ${o} H-300 L-360 ${o * 1.7} H-520`,
              `M170 ${o} H300 L360 ${o * 1.7} H520`,
            ].map((d) => (
              <g key={d}>
                <path d={d} fill="none" stroke="#7C3AED66" strokeWidth="8" />
                <path
                  d={d}
                  fill="none"
                  stroke={RED}
                  strokeWidth="8"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="0.14 1"
                  strokeDashoffset={-((pulse + Math.abs(o) / 300) % 1)}
                  opacity={f > on ? 1 : 0}
                />
              </g>
            )),
          )}
          {f > cap
            ? [0, 1, 2].map((i) => {
                const t = ((f - cap) / 30 + i / 3) % 1;
                return (
                  <rect
                    key={i}
                    x={-180 - t * 160}
                    y={-180 - t * 160}
                    width={360 + t * 320}
                    height={360 + t * 320}
                    rx={50 + t * 60}
                    fill="none"
                    stroke={LILAC}
                    strokeWidth="8"
                    opacity={1 - t}
                  />
                );
              })
            : null}
          <g transform={`scale(${0.55 + 0.45 * p})`}>
            <rect
              x="-180"
              y="-180"
              width="360"
              height="360"
              rx="44"
              fill="#1A1030"
              stroke="white"
              strokeWidth="8"
            />
            <rect
              x="-132"
              y="-132"
              width="264"
              height="264"
              rx="26"
              fill={VIOLET}
            />
            <rect
              x="-132"
              y="-132"
              width="264"
              height="264"
              rx="26"
              fill={RED}
              opacity={0.35 + 0.3 * Math.sin(f / 6)}
            />
          </g>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 975,
          textAlign: "center",
          opacity: Math.min(1, p),
        }}
      >
        <div style={{ ...en, fontWeight: 600, fontSize: 40 }}>HONOR</div>
        <div style={{ ...en, fontSize: 96 }}>C1+</div>
      </div>
    </>
  );
};

// 11 ---------- Remote areas: layered mountains, a worker, a signal that holds ----------
const Remote = () => {
  const f = useCurrentFrame();
  const c = chapter("remote");
  const k = interpolate(f, [c.from - 8, c.to], [0, 1], clamp);
  const help = at(102.3);
  const good = ramp(f, help, 14);
  const worker = pop(f, at(99.45));
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 190,
        width: 960,
        height: 1160,
        borderRadius: 56,
        overflow: "hidden",
        border: `4px solid ${LILAC}`,
        background: `linear-gradient(180deg, #160A33 0%, #5B1A56 55%, ${RED} 110%)`,
      }}
    >
      <svg width={960} height={1160}>
        <circle cx={700 - k * 30} cy={330} r="110" fill="#FFD9DF" />
        <g transform={`translate(${-k * 30} 0)`}>
          <path
            d="M-60 760 L180 420 L330 610 L560 340 L800 640 L900 520 L1100 760 V1200 H-60Z"
            fill="#3A1857"
          />
        </g>
        <g transform={`translate(${-k * 80} 0)`}>
          <path
            d="M-60 900 L140 650 L330 830 L520 610 L760 860 L930 700 L1200 920 V1200 H-60Z"
            fill="#241040"
          />
        </g>
        <g
          transform={`translate(${760 - k * 80} 520)`}
          stroke="white"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M0 250 L46 0 L92 250 M14 170 H78 M26 100 H66 M14 170 L66 100 M78 170 L26 100" />
          <path d="M14 -18 A46 46 0 0 1 78 -18" opacity={0.3 + 0.7 * good} />
          <path
            d="M-10 -44 A80 80 0 0 1 102 -44"
            opacity={0.12 + 0.88 * good}
          />
        </g>
        <g transform={`translate(${-k * 140} 0)`}>
          <path
            d="M-60 1010 C200 900 420 1040 640 960 S1000 930 1300 1010 V1200 H-60Z"
            fill={INK}
          />
        </g>
        <g transform={`translate(230 ${1010 + (1 - worker) * 300}) scale(1.5)`}>
          <path d="M-70 110 C-70 30 -40 6 0 6 S70 30 70 110Z" fill={VIOLET} />
          <path
            d="M-24 10 L0 46 L24 10"
            fill="none"
            stroke="white"
            strokeWidth="6"
          />
          <circle cx="0" cy="-34" r="38" fill="#E9B99A" />
          <path d="M-50 -46 H50 A50 46 0 0 0 -50 -46Z" fill={RED} />
          <rect x="-60" y="-50" width="120" height="12" rx="6" fill="white" />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          right: 50,
          bottom: 60,
          display: "flex",
          gap: 16,
          alignItems: "flex-end",
          padding: "26px 34px",
          borderRadius: 34,
          background: "rgba(7,4,14,0.85)",
          border: `5px solid ${good > 0.5 ? "white" : RED}`,
          scale: String(pop(f, at(100.75))),
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              width: 44,
              height: 50 + i * 42,
              borderRadius: 12,
              background:
                i === 0 || good > i / 4
                  ? good > 0
                    ? LILAC
                    : RED
                  : "#ffffff22",
            }}
          />
        ))}
      </div>
      <div
        dir="rtl"
        style={{
          ...ar,
          position: "absolute",
          right: 50,
          top: 50,
          fontSize: 92,
          padding: "2px 40px 20px",
          borderRadius: 32,
          background: BRAND,
          scale: String(pop(f, at(100.23))),
        }}
      >
        المناطق النائية
      </div>
    </div>
  );
};

export const SCENES: Record<string, React.FC> = {
  hook: Hook,
  welcome: Welcome,
  opinion: Opinion,
  client: Client,
  convinced: Convinced,
  camera: Camera,
  specs: Specs,
  network: Network,
  satellite: Satellite,
  chip: Chip,
  remote: Remote,
};

/** Tick that lands on each station when the camera pulls back at the end. */
export const Tick: React.FC<{ readonly index: number }> = ({ index }) => {
  const f = useCurrentFrame();
  const from = byeFrom + 22 + index * 3;
  if (f < from) return null;
  return (
    <svg
      width={460}
      height={460}
      viewBox="0 0 100 100"
      style={{
        position: "absolute",
        right: -90,
        top: 30,
        scale: String(pop(f, from, 9)),
      }}
    >
      <circle
        cx="50"
        cy="50"
        r="42"
        fill={index % 2 ? VIOLET : RED}
        stroke="white"
        strokeWidth="7"
      />
      <path
        d="M31 52 L45 66 L70 36"
        fill="none"
        stroke="white"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
