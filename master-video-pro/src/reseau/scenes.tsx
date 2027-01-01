import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  clamp,
  Cam,
  Cut,
  INOUT,
  Man,
  mix,
  Paper,
  Plane,
  pop,
  ramp,
  Torn,
  Word,
} from "./kit";
import { A27, Block, HonorBox, Shade, Studio } from "./studio";
import { at, chapter, talkFrames, TONE } from "./timeline";

const G = TONE.gold;
const B = TONE.blue;
const R = TONE.crimson;
const P = TONE.pearl;
const E = TONE.emerald;
const C = TONE.copper;
const img = (n: string) => staticFile(`reseau/${n}`);
const lerpColor = (a: string, b: string, t: number) => {
  const h = (c: string, i: number) =>
    parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(mix(h(a, i), h(b, i), t))).join(",")})`;
};
/** Studio wall: one colour, lit from above, darker towards the floor line. */
const Wall: React.FC<{ readonly top: string; readonly low: string }> = ({
  top,
  low,
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 50% at 50% 42%, rgba(255,255,255,.42), transparent 70%), linear-gradient(${top}, ${low})`,
    }}
  />
);

/** The shop's round logo used as a seal. */
const Seal: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly from: number;
  readonly tilt?: number;
}> = ({ x, y, size, from, tilt = -12 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const p = ramp(f, from, 6, Easing.in(Easing.quad));
  return (
    <Img
      src={img("logo.png")}
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        transform: `scale(${mix(2.3, 1, p)}) rotate(${tilt + (1 - p) * 24}deg)`,
        opacity: Math.min(1, p * 2),
        filter: `drop-shadow(0 ${mix(90, 14, p)}px ${mix(60, 14, p)}px rgba(0,0,0,.5))`,
      }}
    />
  );
};

// 1 ---------- "We buy from you, we swap with you, we never swap YOU" ----------
const Hook = () => {
  const f = useCurrentFrame();
  const b = at(30.8);
  const c = at(31.8);
  const shake =
    f >= c + 8 ? Math.exp(-(f - c - 8) / 4) * Math.sin(f * 2.6) * 9 : 0;
  if (f < b - 1) {
    const p = ramp(f, -3, 13);
    return (
      <Cam from={0} push={0.12}>
        <Paper color="#1B1712" crease light="50% 42%" />
        <Foil />
        <Plane z={-60}>
          <div
            style={{
              position: "absolute",
              left: 540 - 470,
              top: 560,
              width: 940,
              height: 940,
              borderRadius: 999,
              background: G[1],
              transform: `scale(${ramp(f, 0, 10)})`,
              boxShadow: "0 20px 50px rgba(0,0,0,.5)",
            }}
          >
            <Img
              src={img("paper.jpg")}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 999,
                mixBlendMode: "multiply",
              }}
            />
          </div>
        </Plane>
        <Word at={-4} y={375} size={270} color={G[2]}>
          نشري
        </Word>
        <Man
          clip="A"
          from={0}
          x={540}
          y={mix(260, 560, p)}
          width={mix(1700, 1120, p)}
          tone="gold"
          tilt={mix(-7, 0, p)}
        />
        <Plane z={60}>
          <Torn y={1390} color={G[2]} tilt={-2} />
          <Bag x={mix(1500, 865, pop(f, 6, 11))} y={1290} />
          <Word at={at(30.4)} y={1590} x={470} size={210} color={G[0]}>
            عليكم
          </Word>
        </Plane>
      </Cam>
    );
  }
  if (f < c - 1) {
    const t = ramp(f, b, 22, INOUT);
    const a = t * Math.PI;
    const card = (src: string, k: number, radius: number) => {
      const th = a + k * Math.PI;
      return (
        <Img
          src={img(src)}
          style={{
            position: "absolute",
            left: 540 - 205 + Math.cos(th) * 235,
            top: 560 + Math.sin(th) * 60,
            width: 410,
            height: src === "lid.png" ? 820 : 863,
            borderRadius: radius,
            transform: `scale(${1 + Math.sin(th) * 0.16}) rotate(${Math.cos(th) * 7}deg)`,
            zIndex: Math.sin(th) > 0 ? 2 : 1,
            boxShadow: "0 34px 46px rgba(10,25,50,.42)",
          }}
        />
      );
    };
    return (
      <Cam from={b} push={0.12} turn={-1}>
        <Paper color={B[2]} light="50% 40%" />
        <Cut x={540} y={1000} w={1000} h={1000} lift={0.5}>
          <g
            fill="none"
            stroke={B[1]}
            strokeWidth={54}
            transform={`rotate(${t * 180} 500 500)`}
          >
            <path d="M90 500 A 410 410 0 0 1 790 210" />
            <path d="M910 500 A 410 410 0 0 1 210 790" />
            <path d="M700 90 L 850 250 L 640 290 Z" fill={B[1]} stroke="none" />
            <path
              d="M300 910 L 150 750 L 360 710 Z"
              fill={B[1]}
              stroke="none"
            />
          </g>
        </Cut>
        {card("a27.png", 0, 50)}
        {card("lid.png", 1, 10)}
        <Word at={b - 1} y={370} size={280} color={B[0]}>
          نبدّل
        </Word>
        <Word at={at(31.25)} y={1620} size={200} color={B[0]} face="serif">
          عليكم
        </Word>
      </Cam>
    );
  }
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake}px)` }}>
      <Cam from={c} push={0.12}>
        <Paper color={R[1]} crease />
        <Word at={c - 1} y={330} size={290} color={R[2]}>
          وما
        </Word>
        <Man clip="B" from={c} x={560} y={520} width={1120} tone="crimson" />
        <Plane z={50}>
          <Torn y={1330} color={R[2]} variant={1} tilt={2} />
          <Word at={at(31.95)} y={1560} size={158} color={R[0]}>
            نبدّلكمش
          </Word>
          <Seal x={860} y={1250} size={330} from={c + 2} />
        </Plane>
      </Cam>
    </AbsoluteFill>
  );
};
/** Gold leaf thrown at the lens on the very first frames. */
const Foil = () => {
  const f = useCurrentFrame();
  return (
    <Plane z={140} style={{ zIndex: 5 }}>
      {Array.from({ length: 34 }, (_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const d =
          (0.25 + random(`d${i}`)) * 1500 * (1 - Math.exp(-(f + 3) / 9));
        const w = 26 + random(`w${i}`) * 74;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 540 + Math.cos(a) * d,
              top: 900 + Math.sin(a) * d * 1.3 + f * f * 0.5,
              width: w,
              height: w * 0.7,
              clipPath: "polygon(8% 20%, 60% 0, 100% 38%, 78% 100%, 22% 82%)",
              background: `linear-gradient(${i * 40}deg, #7A5520, ${G[1]} 40%, #FFF2CC 55%, ${G[1]})`,
              transform: `rotate3d(${random(`x${i}`)}, 1, .4, ${f * 17 + i * 50}deg)`,
            }}
          />
        );
      })}
    </Plane>
  );
};
const Bag: React.FC<{ readonly x: number; readonly y: number }> = ({
  x,
  y,
}) => {
  const f = useCurrentFrame();
  return (
    <Cut
      x={x}
      y={y}
      w={340}
      h={440}
      style={{
        transform: `rotate(${Math.sin(f / 5) * 5}deg)`,
        transformOrigin: "50% 0",
      }}
    >
      <path
        d="M105 110 C 105 -20 235 -20 235 110"
        fill="none"
        stroke="#8E6A30"
        strokeWidth={13}
      />
      <path d="M10 100 H 330 L 345 430 H -5 Z" fill="#FBF6EA" />
      <path d="M330 100 L 345 430 H 270 L 285 100 Z" fill="#E6DAC0" />
      <image href={img("logo.png")} x={48} y={165} width={215} height={215} />
    </Cut>
  );
};

// 2 ---------- Today's page of the calendar ----------
const Intro = () => {
  const f = useCurrentFrame();
  const c = chapter("intro");
  const flip = ramp(f, at(0.48), 11, INOUT);
  const leaf = (children: React.ReactNode, style?: React.CSSProperties) => (
    <div
      style={{
        position: "absolute",
        left: 210,
        top: 430,
        width: 660,
        height: 660,
        background: "#FFFDF8",
        boxShadow: "0 30px 46px rgba(60,50,40,.3)",
        ...style,
      }}
    >
      <div style={{ height: 130, background: C[1] }}>
        <Img
          src={img("paper.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            mixBlendMode: "multiply",
          }}
        />
      </div>
      {children}
    </div>
  );
  return (
    <Cam from={c.from} push={0.06}>
      <Paper color={P[2]} light="30% 20%" />
      <Word at={at(0.14)} y={270} size={130} color={P[0]} face="serif">
        بسم الله
      </Word>
      <Plane z={40} style={{ transformStyle: "preserve-3d" }}>
        {leaf(null, { transform: "rotate(-2.4deg)", background: "#F1ECE2" })}
        {leaf(
          <>
            <Word at={at(0.48)} x={330} y={330} size={205} color={P[0]}>
              اليوم
            </Word>
            <Word
              at={at(0.72)}
              x={330}
              y={535}
              size={110}
              color={C[1]}
              face="thin"
            >
              عدنا يوم
            </Word>
          </>,
        )}
        {flip < 1
          ? leaf(null, {
              transformOrigin: "50% 0",
              transform: `perspective(1500px) rotateX(${flip * 165}deg)`,
              opacity: 1 - ramp(f, at(0.48) + 8, 4),
            })
          : null}
        {[330, 750].map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: x - 13,
              top: 375,
              width: 26,
              height: 120,
              borderRadius: 20,
              background: "linear-gradient(90deg,#777,#eee,#888)",
            }}
          />
        ))}
      </Plane>
      <Plane z={70}>
        <Word at={at(1.36)} y={1215} size={96} color={P[0]} face="thin">
          Vraiment
        </Word>
        <Word at={at(1.72)} y={1350} size={190} color={C[1]}>
          Spécial
        </Word>
        {f >= at(2.26) - 6 ? (
          <div
            style={{
              transform: `translateY(${(1 - ramp(f, at(2.26) - 6, 9)) * 500}px)`,
            }}
          >
            <Torn y={1530} color={B[0]} tilt={-1.5} />
          </div>
        ) : null}
        <Word
          at={at(2.26)}
          x={690}
          y={1685}
          size={140}
          color={B[2]}
          move="rise"
        >
          تبعو
        </Word>
        <Word
          at={at(2.54)}
          x={350}
          y={1685}
          size={140}
          color="#fff"
          move="rise"
        >
          معنا
        </Word>
      </Plane>
    </Cam>
  );
};

// 3 ---------- One minute ----------
const Minute = () => {
  const f = useCurrentFrame();
  const c = chapter("minute");
  const t = interpolate(f, [c.from, c.to + 6], [0, 0.94], clamp);
  const a = t * Math.PI * 2;
  return (
    <Cam from={c.from} push={0.14}>
      <Paper color={C[1]} />
      <Cut x={540} y={780} w={800} h={960}>
        <rect x={352} y={10} width={96} height={110} rx={18} fill={C[0]} />
        <rect x={300} y={-26} width={200} height={62} rx={22} fill={C[0]} />
        <circle cx={400} cy={520} r={410} fill={C[0]} />
        <circle cx={400} cy={520} r={352} fill="#FFF9F0" />
        <path
          d={`M400 520 L400 196 A324 324 0 ${t > 0.5 ? 1 : 0} 1 ${400 + Math.sin(a) * 324} ${520 - Math.cos(a) * 324} Z`}
          fill={C[2]}
        />
        {Array.from({ length: 60 }, (_, i) => (
          <rect
            key={i}
            x={i % 5 ? 397 : 393}
            y={190}
            width={i % 5 ? 6 : 14}
            height={i % 5 ? 20 : 48}
            fill={C[0]}
            transform={`rotate(${i * 6} 400 520)`}
          />
        ))}
        <g transform={`rotate(${t * 360} 400 520)`}>
          <path d="M389 585 L395 215 H405 L411 585 Z" fill="#B4231F" />
        </g>
        <circle cx={400} cy={520} r={28} fill={C[0]} />
        <text
          x={400}
          y={700}
          textAnchor="middle"
          style={{
            fontFamily: "MasterAlex",
            fontWeight: 900,
            fontSize: 110,
            fill: C[0],
          }}
        >
          60
        </text>
      </Cut>
      <Word at={at(3.48)} y={1410} size={215} color="#FFF6EA">
        لدقيقة
      </Word>
      <Word at={at(3.96)} y={1610} size={150} color={C[0]} face="serif">
        التالية
      </Word>
    </Cam>
  );
};

// 4 ---------- The customer on the podium ----------
const King = () => {
  const f = useCurrentFrame();
  const c = chapter("king");
  const up = (i: number) => (1 - ramp(f, c.from - 4 + i * 4, 13)) * 700;
  const crown = at(6.1);
  const fall = ramp(f, crown, 9, Easing.out(Easing.back(1.6)));
  return (
    <Cam from={c.from}>
      <Paper color="#1B1712" crease light="50% 45%" />
      <AbsoluteFill
        style={{
          background:
            "conic-gradient(from 158deg at 50% -8%, transparent, rgba(239,221,178,.34) 22deg, transparent 44deg)",
        }}
      />
      <Word at={at(5.2)} y={140} size={100} color={G[1]} face="serif">
        اليوم أمين
      </Word>
      <Word at={at(6.1)} y={385} size={215} color={G[2]}>
        تهلا
      </Word>
      <Plane z={30}>
        <Man
          clip="B"
          from={c.from}
          x={575}
          y={700 + up(1)}
          width={800}
          tone="gold"
        />
        {f >= crown ? (
          <Cut
            x={555}
            y={mix(300, 690, fall)}
            w={300}
            h={190}
            style={{ transform: `rotate(${mix(-50, -6, fall)}deg)` }}
          >
            <path
              d="M10 180 L-6 40 L80 110 L150 0 L220 110 L306 40 L290 180 Z"
              fill={G[1]}
            />
            <path d="M10 180 L14 146 H286 L290 180 Z" fill={G[2]} />
            {[-6, 150, 306].map((x, i) => (
              <circle
                key={x}
                cx={x}
                cy={i === 1 ? -4 : 36}
                r={17}
                fill={G[2]}
              />
            ))}
          </Cut>
        ) : null}
      </Plane>
      <Plane z={60}>
        {[
          [1000, 1370, G[2]],
          [1300, 1560, G[1]],
        ].map(([w, y, color], i) => (
          <div
            key={y}
            style={{
              position: "absolute",
              left: 540 - Number(w) / 2,
              top: Number(y) + up(i),
              width: w,
              height: 700,
              background: color,
              boxShadow: "0 -6px 34px rgba(0,0,0,.4)",
            }}
          >
            <Img
              src={img("paper.jpg")}
              style={{
                width: "100%",
                height: "100%",
                mixBlendMode: "multiply",
              }}
            />
          </div>
        ))}
        <Word at={at(6.52)} y={1465} size={122} color={G[0]}>
          في الكليون
        </Word>
        <Word at={at(7.08)} y={1665} size={130} color={G[0]} face="serif">
          تاعنا
        </Word>
      </Plane>
    </Cam>
  );
};

// 5 ---------- "Give us your opinion" ----------
const Ask = () => {
  const f = useCurrentFrame();
  const c = chapter("ask");
  const p = pop(f, c.from - 2, 12);
  return (
    <Cam from={c.from} push={0.1}>
      <Paper color={E[1]} />
      <Cut
        x={540}
        y={640}
        w={920}
        h={800}
        style={{
          transform: `scale(${0.5 + p * 0.5}) rotate(${(1 - p) * -14}deg)`,
          transformOrigin: "30% 100%",
        }}
      >
        <path
          d="M70 0 H850 Q920 0 920 70 V550 Q920 620 850 620 H400 L250 800 L270 620 H70 Q0 620 0 550 V70 Q0 0 70 0 Z"
          fill="#FFFDF6"
        />
      </Cut>
      <Word at={at(18.38)} y={320} size={100} color={E[0]} face="thin">
        أعطينا
      </Word>
      <Word at={at(18.78)} y={570} size={215} color={E[1]}>
        الرأي
      </Word>
      <Word at={at(19.1)} y={765} size={115} color={E[0]} face="serif">
        تاعك
      </Word>
      <Plane z={60}>
        <Man
          clip="D"
          from={c.from}
          x={mix(200, 430, ramp(f, c.from - 4, 12))}
          y={1000}
          width={900}
          tone="emerald"
        />
        <Cut
          x={mix(1400, 880, pop(f, c.from + 3))}
          y={1540}
          w={210}
          h={760}
          style={{ transform: "rotate(-24deg)" }}
        >
          <rect x={56} y={230} width={98} height={560} rx={30} fill={E[0]} />
          <rect x={30} y={196} width={150} height={56} rx={14} fill="#FFFDF6" />
          <circle cx={105} cy={105} r={104} fill="#222B28" />
          {[-60, -30, 0, 30, 60].map((k) => (
            <path
              key={k}
              d={`M${105 + k} ${105 - Math.sqrt(1e4 - k * k)} V${105 + Math.sqrt(1e4 - k * k)} M${105 - Math.sqrt(1e4 - k * k)} ${105 + k} H${105 + Math.sqrt(1e4 - k * k)}`}
              stroke="#5A6A64"
              strokeWidth={6}
            />
          ))}
        </Cut>
      </Plane>
    </Cam>
  );
};

// 6 ---------- From the Galaxy A27 up to the HONOR 600 Lite ----------
const Swap = () => {
  const f = useCurrentFrame();
  const c = chapter("swap");
  const go = at(22.75);
  const t = ramp(f, go, 24, INOUT);
  const y = t * 11;
  const t0 = (f - c.from) / 30;
  const land = at(23.5);
  return (
    <AbsoluteFill>
      <Wall
        top={lerpColor("#5E88B8", "#F6F5F2", t)}
        low={lerpColor("#15294A", "#CFD2D8", t)}
      />
      <Word at={at(24.1)} y={520} size={470} color="#C9CDD6">
        600
      </Word>
      {f >= at(22.9) - 1 && f < land ? (
        <div
          style={{
            transform: `translateY(${mix(420, -260, ramp(f, at(22.9), 18, Easing.linear))}px)`,
          }}
        >
          <Word at={at(22.9)} y={960} size={330} color={B[1]} to={land - 2}>
            تطلع
          </Word>
        </div>
      ) : null}
      <Studio
        cam={[Math.sin(t0 * 0.7) * 0.9, y + 1.1, 13.6 - t0 * 0.25]}
        look={[0, y + 0.1, 0]}
        tint={t > 0.5 ? "#ffffff" : "#9cc4ff"}
      >
        <Block
          round
          w={3.1}
          h={0.4}
          d={1}
          color="#274A7C"
          position={[0, -2.05, 0]}
          gloss={0.35}
        />
        <Block
          round
          w={4.1}
          h={0.35}
          d={1}
          color="#1B3760"
          position={[0, -2.42, 0]}
          gloss={0.35}
        />
        <A27
          position={[0, -0.15 + Math.max(0, t) * 0.4, 0]}
          rotation={[
            -0.05,
            mix(-1.1, 0.42, ramp(f, c.from - 6, 40)) + t0 * 0.06,
            0.02,
          ]}
          scale={1.08}
        />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = (i + 1) / 6;
          return (
            <Block
              key={i}
              w={2.5}
              h={0.32}
              d={1.9}
              color={lerpColor("#3E6CA6", "#F4F3F0", k)}
              position={[
                (i % 2 ? 1 : -1) * mix(1.25, 0.9, k),
                3.3 + i * 1.05,
                -0.9,
              ]}
            />
          );
        })}
        <Block
          round
          w={3.3}
          h={0.4}
          d={1}
          color="#FAF9F6"
          position={[0, 8.95, 0]}
        />
        <Block
          round
          w={4.4}
          h={0.35}
          d={1}
          color="#E3E4E8"
          position={[0, 8.58, 0]}
        />
        <HonorBox
          position={[0, 10.76, 0]}
          rotation={[0, mix(2.6, -0.48, ramp(f, go + 4, 40)) + t0 * 0.05, 0]}
          scale={1}
        />
      </Studio>
      {f < go + 6 ? (
        <div style={{ transform: `translateY(${t * 1500}px)` }}>
          <Word at={at(20.22)} y={215} size={84} color="#EAF4FB" face="thin">
            وشنو هي اللي
          </Word>
          <Word at={at(20.92)} y={385} size={138} color="#fff">
            خلاتك تبدّل
          </Word>
          <Word
            at={at(21.78)}
            y={1560}
            x={860}
            size={110}
            color={B[2]}
            face="serif"
          >
            من
          </Word>
          <Word
            at={at(21.95)}
            y={1555}
            x={455}
            size={92}
            color="#fff"
            face="thin"
          >
            Galaxy
          </Word>
          <Word at={at(21.95) + 2} y={1695} size={185} color="#fff">
            A27 5G
          </Word>
        </div>
      ) : null}

      <Word at={land} y={255} size={165} color={P[0]}>
        HONOR
      </Word>
      <Word at={at(24.5)} y={1610} size={215} color={C[1]} face="serif">
        Lite
      </Word>
    </AbsoluteFill>
  );
};

// 7 ---------- "I swapped it for the network" ----------
const Signal = () => {
  const f = useCurrentFrame();
  const c = chapter("signal");
  const cue = [c.from - 2, at(90.06), at(90.35), at(90.6), at(90.92)];
  const h = [0.7, 1.4, 2.1, 2.9, 3.8];
  const t0 = (f - c.from) / 30;
  const top = Math.max(0.001, pop(f, cue[4], 12)) * h[4];
  return (
    <AbsoluteFill>
      <Wall top="#EAF5FA" low="#8FBBDD" />
      {[0, 1, 2].map((i) => {
        const p = ramp(f, cue[4] + 3 + i * 4, 16);
        return p > 0 ? (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 866 - 170 - i * 120,
              top: 520 - 170 - i * 120,
              width: 340 + i * 240,
              height: 340 + i * 240,
              borderRadius: 999,
              border: `${20 - i * 4}px solid #fff`,
              opacity: (1 - i * 0.25) * p,
              transform: `scale(${0.6 + p * 0.4})`,
            }}
          />
        ) : null;
      })}
      <Studio
        cam={[-1.6 + t0 * 0.9, 2.4, 13.4]}
        look={[0, 0.5, 0]}
        tint="#bfe2ff"
      >
        <Shade y={-1.35} opacity={0.25} />
        {h.map((v, i) => {
          const g = Math.max(0.001, pop(f, cue[i], 12)) * v;
          return (
            <Block
              key={i}
              w={0.66}
              h={g}
              d={0.66}
              color={lerpColor("#CFE6F3", "#1D4E8C", i / 4)}
              position={[-1.5 + i * 0.75, -1.35 + g / 2, 0]}
              gloss={0.22}
            />
          );
        })}
        <HonorBox
          position={[1.5, -1.35 + top + 0.62, 0]}
          rotation={[0, -0.4 + t0 * 0.25, 0]}
          scale={f >= cue[4] - 1 ? 0.38 : 0.001}
        />
      </Studio>
      <Word at={at(89.8)} y={235} x={690} size={130} color={B[0]} face="serif">
        وأنا
      </Word>
      <Word at={at(90.06)} y={235} x={380} size={130} color={B[0]} face="thin">
        بدّلتو
      </Word>
      <Word at={at(90.5)} y={1470} size={110} color={B[0]} face="thin">
        على جال
      </Word>
      <Word at={at(90.92)} y={1690} size={245} color={B[0]}>
        الريزو
      </Word>
    </AbsoluteFill>
  );
};

// 8 ---------- A crowd with a question ----------
const Person: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly s: number;
  readonly color: string;
  readonly lift: number;
  readonly arcs: number;
}> = ({ x, y, s, color, lift, arcs }) => (
  <Cut x={x} y={y - lift} w={200 * s} h={300 * s} lift={0.6}>
    <g transform={`scale(${s})`}>
      <circle cx={100} cy={62} r={60} fill={color} />
      <path
        d="M0 300 V230 Q0 140 100 140 Q200 140 200 230 V300 Z"
        fill={color}
      />
      {[0, 1, 2].map((i) =>
        arcs > i ? (
          <path
            key={i}
            d={`M${100 - 32 - i * 26} ${-34 - i * 24} Q100 ${-78 - i * 38} ${132 + i * 26} ${-34 - i * 24}`}
            fill="none"
            stroke="#fff"
            strokeWidth={13}
            strokeLinecap="round"
          />
        ) : null,
      )}
    </g>
  </Cut>
);
const People = () => {
  const f = useCurrentFrame();
  const c = chapter("people");
  const net = at(93.32);
  return (
    <Cam from={c.from} push={0.08} turn={-1}>
      <Paper color={C[2]} light="50% 20%" />
      {[0, 1, 2].map((row) =>
        Array.from({ length: 5 - (row % 2) }, (_, i) => {
          const p = pop(f, c.from - 3 + row * 4 + ((i * 3) % 7), 13);
          const s = 0.92 + row * 0.16;
          const x = (i + 0.5 - (5 - (row % 2)) / 2) * 238 * s + 540;
          const on = f >= net + i * 2 + row;
          return (
            <Person
              key={`${row}${i}`}
              x={x}
              y={905 + row * 200 + (1 - p) * 900}
              s={s}
              color={
                on && row === 1 && i === 1
                  ? "#FFF8EE"
                  : [C[1], "#9E4F2A", C[0]][row]
              }
              lift={on ? Math.abs(Math.sin((f - net) / 4 + i)) * 20 : 0}
              arcs={on ? Math.floor((f - net - i * 2 - row) / 3) : 0}
            />
          );
        }),
      )}
      <Plane z={60}>
        <Word at={at(92.24)} y={260} x={765} size={122} color={C[0]}>
          تنصح
        </Word>
        <Word at={at(92.62)} y={260} x={315} size={122} color={C[1]}>
          الناس
        </Word>
        <Word at={at(92.9)} y={430} size={100} color={C[0]} face="serif">
          من ناحية
        </Word>
        <Torn y={1470} color={C[0]} tilt={1.5} variant={1} />
        <Word at={net} y={1650} x={610} size={235} color={C[2]}>
          الريزو
        </Word>
        <Word at={at(93.6)} y={1640} x={160} size={260} color={C[1]}>
          ؟
        </Word>
      </Plane>
    </Cam>
  );
};

// 9 ---------- A friend's advice: two cups and a string ----------
const Cups = () => {
  const f = useCurrentFrame();
  const c = chapter("cups");
  const talk = at(94.16);
  const inn = ramp(f, c.from - 5, 13);
  const wave = f > talk ? 46 * Math.exp(-(f - talk) / 26) : 4;
  const pts = Array.from({ length: 61 }, (_, i) => {
    const u = i / 60;
    return `${250 + u * 580},${mix(900, 1010, u) + Math.sin(u * Math.PI) * (26 + Math.sin(u * 22 - f * 1.5) * wave)}`;
  }).join(" ");
  const cup = (x: number, y: number, k: 1 | -1, delay: number) => (
    <Cut
      x={x - k * (1 - inn) * 500}
      y={y}
      w={330}
      h={330}
      style={{
        transform: `rotate(${k * 90 + Math.sin(f / 3) * (f > talk + delay ? 2.5 : 0)}deg)`,
      }}
    >
      <path d="M0 0 H330 L275 320 H55 Z" fill="#FFFDF6" />
      <path d="M12 72 H318 L302 165 H28 Z" fill={E[1]} />
      <ellipse cx={165} cy={0} rx={165} ry={28} fill="#DAD6CB" />
    </Cut>
  );
  return (
    <Cam from={c.from} push={0.1}>
      <Paper color={E[0]} crease />
      <Word at={talk} y={390} size={225} color={E[2]}>
        نصحني
      </Word>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <polyline
          points={pts}
          fill="none"
          stroke="#F3E7C9"
          strokeWidth={9}
          strokeLinecap="round"
          opacity={inn}
        />
      </svg>
      <Plane z={40}>
        {cup(120, 895, -1, 0)}
        {cup(960, 1015, 1, 6)}
        {[0, 1, 2].map((i) => {
          const u = ((((f - talk) / 15 + i / 3) % 1) + 1) % 1;
          return f > talk ? (
            <div
              key={i}
              style={{
                position: "absolute",
                left: mix(270, 800, u),
                top: mix(890, 1000, u) + Math.sin(u * Math.PI) * 26 - 17,
                width: 34,
                height: 34,
                borderRadius: 40,
                background: G[2],
                opacity: Math.sin(u * Math.PI),
              }}
            />
          ) : null;
        })}
        <Word at={at(94.58)} y={1390} size={240} color="#fff">
          بالريزو
        </Word>
        <Word at={at(95.06)} y={1595} size={150} color={E[1]} face="serif">
          يا خويا
        </Word>
      </Plane>
    </Cam>
  );
};

// 10 ---------- Checked under the magnifier ----------
const Proof = () => {
  const f = useCurrentFrame();
  const c = chapter("proof");
  const ok = at(98.72);
  const t = ramp(f, c.from - 2, ok - c.from + 2, INOUT);
  const x = mix(1000, 540, t);
  const y = mix(560, 860, t) + Math.sin(f / 5) * 8;
  const s = pop(f, ok, 10);
  return (
    <Cam from={c.from} push={0.08}>
      <Paper color={P[2]} crease light="60% 30%" />
      {Array.from({ length: 17 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: 400 + i * 62,
            right: 110,
            width: i % 4 === 3 ? 480 : 860,
            height: 20,
            borderRadius: 4,
            background: "#CFCDC8",
          }}
        />
      ))}
      <Word at={at(98.02)} y={255} size={165} color={P[0]} face="serif">
        وصبت بلّي
      </Word>
      <Plane z={60}>
        <div
          style={{
            position: "absolute",
            left: x - 340,
            top: y - 340,
            width: 680,
            height: 680,
            borderRadius: 999,
            overflow: "hidden",
            background: f >= ok ? E[2] : "#FFFEFB",
            boxShadow: "inset 0 0 60px rgba(0,0,0,.22)",
          }}
        >
          {f < ok ? (
            [0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: 70 + i * 130 + ((y * 1.2) % 60),
                  left: -100 + (x % 90),
                  width: 900,
                  height: 46,
                  background: "#BFBDB8",
                }}
              />
            ))
          ) : (
            <div style={{ transform: `scale(${s})`, height: "100%" }}>
              <Word at={ok} x={340} y={330} size={330} color={E[0]}>
                صحّ
              </Word>
            </div>
          )}
        </div>
        <Cut x={x} y={y} w={800} h={800} lift={1.6}>
          <circle
            cx={400}
            cy={400}
            r={352}
            fill="none"
            stroke="#2E3136"
            strokeWidth={40}
          />
          <circle
            cx={400}
            cy={400}
            r={334}
            fill="none"
            stroke="#9EA3AB"
            strokeWidth={8}
          />
          <g transform="rotate(38 400 400)">
            <rect x={368} y={768} width={64} height={80} fill="#9EA3AB" />
            <rect
              x={350}
              y={830}
              width={100}
              height={480}
              rx={42}
              fill={C[1]}
            />
          </g>
        </Cut>
        <Word
          at={at(98.94)}
          y={1455}
          x={400}
          size={130}
          color={P[0]}
          face="thin"
        >
          كي
        </Word>
        <Word at={at(99.2)} y={1660} x={470} size={175} color={E[1]}>
          النتيجة
        </Word>
      </Plane>
    </Cam>
  );
};

// 11 ---------- "Here I am, I took one" ----------
const Take = () => {
  const f = useCurrentFrame();
  const c = chapter("take");
  const land = at(100.86);
  const p = ramp(f, land - 9, 9, Easing.in(Easing.quad));
  const bounce =
    f > land
      ? Math.abs(Math.sin((f - land) / 2.4)) * 0.22 * Math.exp(-(f - land) / 4)
      : 0;
  const t0 = (f - c.from) / 30;
  return (
    <AbsoluteFill>
      <Wall top="#8CC4A8" low="#1E5343" />
      <Word at={at(99.9)} y={165} size={115} color="#F2FBF4" face="serif">
        هاني جيت
      </Word>
      <Studio
        cam={[0.9 - t0 * 0.6, 2.2, 12.6]}
        look={[0, 0.15, 0]}
        tint="#d9ffe9"
      >
        <Block
          round
          w={3.5}
          h={0.5}
          d={1}
          color="#2F7A60"
          position={[0, -2.05, 0]}
          gloss={0.4}
        />
        <Block
          round
          w={2.7}
          h={0.34}
          d={1}
          color="#CDEBD6"
          position={[0, -1.63, 0]}
        />
        <HonorBox
          position={[
            0,
            mix(mix(6, 0.95, ramp(f, c.from - 6, 16)), 0.16, p) + bounce,
            0,
          ]}
          rotation={[
            0,
            mix(-1.5 + t0 * 0.8, -0.42, p) + t0 * 0.12,
            (1 - p) * 0.14,
          ]}
        />
      </Studio>
      <Word at={at(100.62)} y={1725} x={770} size={190} color="#fff">
        ديت
      </Word>
      <Word at={land} y={1725} x={290} size={190} color={E[2]}>
        واحد
      </Word>
    </AbsoluteFill>
  );
};

// 12 ---------- Gratitude ----------
const Thanks = () => {
  const f = useCurrentFrame();
  const c = chapter("thanks");
  const rise = ramp(f, c.from - 7, 46);
  const cloud = (x: number, y: number, s: number, color: string) => (
    <Cut x={x} y={y} w={620 * s} h={230 * s}>
      <path
        transform={`scale(${s})`}
        d="M60 230 Q-20 220 10 150 Q40 90 120 115 Q150 10 270 30 Q370 40 385 110 Q470 60 535 120 Q640 130 610 200 Q590 232 540 230 Z"
        fill={color}
      />
    </Cut>
  );
  return (
    <Cam from={c.from} push={0.05}>
      <Paper color="#F4E3BF" light="50% 60%" />
      <Plane z={-40}>
        {Array.from({ length: 18 }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 540 - 9,
              top: mix(1600, 1020, rise) - 1100,
              width: 18,
              height: 1100,
              transformOrigin: "50% 100%",
              transform: `rotate(${i * 20 + f * 0.25}deg)`,
              background: "linear-gradient(transparent, #E3BE72)",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 190,
            top: mix(1600, 1020, rise) - 350,
            width: 700,
            height: 700,
            borderRadius: 999,
            background: G[1],
            boxShadow: "0 24px 50px rgba(120,80,20,.35)",
            overflow: "hidden",
          }}
        >
          <Img
            src={img("paper.jpg")}
            style={{ width: "100%", height: "100%", mixBlendMode: "multiply" }}
          />
        </div>
      </Plane>
      <Plane z={50}>
        {cloud(200 + f * 0.3, 1330, 1.15, "#FFFBF1")}
        {cloud(900 - f * 0.3, 1400, 1, "#FBF1DC")}
      </Plane>
      <Word at={at(101.44)} y={400} size={280} color="#4A3212" face="serif">
        الحمد لله
      </Word>
      <Word at={at(101.95)} y={1010} size={128} color="#FFF8E6">
        فضل ربي
      </Word>
      <Word at={at(102.5)} y={1620} size={130} color="#7A5620" face="serif">
        سبحانه
      </Word>
    </Cam>
  );
};

// 13 ---------- Not a blade on the price: care ----------
const Tag = () => {
  const f = useCurrentFrame();
  const c = chapter("tag");
  const snip = at(67.05) + 3;
  const warm = at(67.46);
  const cut = f >= snip ? ramp(f, snip, 14, Easing.in(Easing.quad)) : 0;
  const open = f < snip ? 24 + Math.sin(f / 3) * 5 : 2;
  const half = (clip: string, k: number) => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: clip,
        transform: `translate(${k * cut * 120}px, ${cut * (k > 0 ? 1300 : 60)}px) rotate(${k * cut * 24}deg)`,
      }}
    >
      <Cut
        x={560}
        y={880}
        w={560}
        h={760}
        style={{
          transform: `rotate(${8 + Math.sin(f / 9) * 3}deg)`,
          transformOrigin: "50% 10%",
        }}
      >
        <path
          d="M280 0 L560 190 V700 Q560 760 500 760 H60 Q0 760 0 700 V190 Z"
          fill="#FFF7F0"
        />
        <circle cx={280} cy={150} r={42} fill={R[1]} />
        <text
          x={280}
          y={470}
          textAnchor="middle"
          style={{
            fontFamily: "MasterAlex",
            fontWeight: 900,
            fontSize: 190,
            fill: R[1],
          }}
        >
          DA
        </text>
        <rect x={90} y={560} width={380} height={34} rx={17} fill={R[2]} />
        <rect x={150} y={630} width={260} height={34} rx={17} fill={R[2]} />
      </Cut>
    </div>
  );
  if (f < warm - 1)
    return (
      <Cam from={c.from} push={0.12}>
        <Paper color={R[0]} crease />
        {half("polygon(0 0, 1080px 0, 1080px 880px, 0 1030px)", -1)}
        {half("polygon(0 1030px, 1080px 880px, 1080px 1920px, 0 1920px)", 1)}
        <Plane z={60}>
          <Cut
            x={mix(-500, 300, ramp(f, c.from, 12)) + (f >= snip ? 120 : 0)}
            y={985}
            w={900}
            h={300}
            style={{ transform: "rotate(-8deg)" }}
          >
            {[1, -1].map((k) => (
              <g key={k} transform={`rotate(${k * open} 430 150)`}>
                <path
                  d={`M420 ${150 - k * 6} L900 ${150 + k * 2} L430 ${150 + k * 44} Z`}
                  fill={k > 0 ? "#D9DCE2" : "#B3B8C1"}
                />
                <rect
                  x={120}
                  y={133}
                  width={320}
                  height={34}
                  rx={17}
                  fill="#15161A"
                />
                <ellipse
                  cx={70}
                  cy={150}
                  rx={104}
                  ry={70}
                  fill="none"
                  stroke="#15161A"
                  strokeWidth={34}
                />
              </g>
            ))}
            <circle cx={430} cy={150} r={20} fill="#6D737E" />
          </Cut>
        </Plane>
        <Word at={at(66.08)} y={165} size={95} color={R[2]} face="serif">
          صحّ، هي
        </Word>
        <Word at={at(66.86)} y={370} size={185} color="#fff">
          ماشي
        </Word>
        <Word at={at(67.05)} y={1610} size={235} color="#E5626B">
          يذبحك
        </Word>
      </Cam>
    );
  const p = pop(f, warm - 1, 11);
  const heart =
    "M450 830 C 300 690 0 500 0 250 C 0 100 110 0 235 0 C 330 0 410 50 450 135 C 490 50 570 0 665 0 C 790 0 900 100 900 250 C 900 500 600 690 450 830 Z";
  return (
    <Cam from={warm} push={0.08}>
      <Paper color={C[2]} light="50% 40%" />
      <Word at={warm - 1} y={355} size={235} color={R[1]}>
        يتهلّا
      </Word>
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 560,
          width: 900,
          height: 830,
          transform: `scale(${p * (1 + Math.max(0, Math.sin((f - warm) / 3.4)) * 0.025)})`,
          filter: "drop-shadow(0 30px 30px rgba(90,30,20,.4))",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `path("${heart}")`,
            background: R[1],
          }}
        >
          <Img
            src={img("paper.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              mixBlendMode: "multiply",
            }}
          />
          <Man
            clip="A"
            from={warm}
            x={470}
            y={40}
            width={820}
            style={{ filter: "none" }}
          />
        </div>
        <svg
          width={900}
          height={830}
          style={{ position: "absolute", overflow: "visible" }}
        >
          <path d={heart} fill="none" stroke="#FFF9F2" strokeWidth={20} />
        </svg>
      </div>
      <Word at={at(68.06)} y={1590} size={230} color={C[0]} face="serif">
        فيك
      </Word>
    </Cam>
  );
};

// 14 ---------- Another deal, if it is written ----------
const Pen = () => {
  const f = useCurrentFrame();
  const c = chapter("pen");
  const turn = at(114.6);
  const flip = ramp(f, turn, 16, INOUT);
  const cues = [
    at(112.96),
    at(113.46),
    at(115.2),
    at(116.34),
    at(117.06),
    c.to,
  ];
  const spot: [number, number][] = [
    [330, 760],
    [300, 990],
    [230, 860],
    [290, 1080],
    [250, 1370],
    [250, 1370],
  ];
  const i = Math.max(
    0,
    cues.findIndex((q, k) => f >= q && f < (cues[k + 1] ?? 1e6)),
  );
  const k = ramp(f, cues[i] - 2, 14);
  const from = spot[Math.max(0, i - 1)];
  const px = mix(from[0], spot[i][0], k) + Math.sin(f * 1.1) * 7;
  const py = mix(from[1], spot[i][1], k) + Math.cos(f * 1.7) * 6;
  const page = (children: React.ReactNode, style?: React.CSSProperties) => (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 480,
        width: 900,
        height: 1080,
        background: "#FFFDF7",
        boxShadow: "0 30px 50px rgba(20,35,60,.35)",
        backgroundImage:
          "repeating-linear-gradient(transparent 0 94px, #BFD3E6 94px 98px)",
        ...style,
      }}
    >
      {children}
    </div>
  );
  const ink = "#1F3F73";
  return (
    <Cam from={c.from} push={0.03}>
      <Paper color={B[1]} light="40% 20%" />
      <Word at={at(114.22)} y={300} size={200} color="#fff" face="serif">
        إن شاء الله
      </Word>
      <Plane z={30}>
        {page(null, { transform: "rotate(1.6deg)", background: "#EFEADD" })}
        {page(
          <>
            <Word
              at={at(114.72)}
              x={690}
              y={140}
              size={100}
              color={C[1]}
              face="thin"
            >
              كاين
            </Word>
            <Word at={at(115.2)} x={450} y={310} size={190} color={ink}>
              معاملة
            </Word>
            <Word at={at(116.34)} x={450} y={530} size={215} color={C[1]}>
              أخرى
            </Word>
            <Word
              at={at(116.95)}
              x={450}
              y={820}
              size={165}
              color={ink}
              face="serif"
            >
              لا كتب ربي
            </Word>
          </>,
        )}
        {flip < 1
          ? page(
              <>
                <Word at={at(112.96)} x={450} y={220} size={190} color={ink}>
                  صحّا
                </Word>
                <Word
                  at={at(113.24)}
                  x={450}
                  y={450}
                  size={180}
                  color={C[1]}
                  face="serif"
                >
                  خي الغالي
                </Word>
                {f >= at(113.46) + 6 ? (
                  <svg
                    width={900}
                    height={1080}
                    style={{ position: "absolute" }}
                  >
                    <path
                      d="M250 780 L400 920 L680 640"
                      fill="none"
                      stroke={E[1]}
                      strokeWidth={54}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDasharray="1 1.2"
                      strokeDashoffset={1 - ramp(f, at(113.46) + 6, 10)}
                    />
                  </svg>
                ) : null}
              </>,
              {
                transformOrigin: "50% 0",
                transform: `perspective(2200px) rotateX(${flip * 172}deg)`,
                opacity: flip > 0.62 ? 0 : 1,
              },
            )
          : null}
        {Array.from({ length: 11 }, (_, n) => (
          <div
            key={n}
            style={{
              position: "absolute",
              left: 138 + n * 79,
              top: 440,
              width: 18,
              height: 84,
              borderRadius: 12,
              background: "linear-gradient(90deg,#333,#ddd,#444)",
            }}
          />
        ))}
      </Plane>
      <Plane z={110}>
        <Cut
          x={px - 185}
          y={py + 330}
          w={120}
          h={820}
          style={{ transform: "rotate(31deg)" }}
          lift={2}
        >
          <path d="M60 0 L96 130 H24 Z" fill={G[1]} />
          <path d="M60 14 V100" stroke="#6B4E1E" strokeWidth={4} />
          <rect x={20} y={128} width={80} height={40} fill={G[2]} />
          <rect x={12} y={166} width={96} height={600} rx={34} fill="#16191F" />
          <rect x={26} y={180} width={12} height={560} rx={6} fill="#4B525E" />
          <rect x={12} y={430} width={96} height={22} fill={G[1]} />
        </Cut>
      </Plane>
    </Cam>
  );
};

// 15 ---------- Goodbye ----------
const Bye = () => {
  const f = useCurrentFrame();
  const c = chapter("bye");
  return (
    <Cam from={c.from} push={0.08} turn={-1}>
      <Paper color={C[1]} light="50% 40%" />
      <Plane z={-50}>
        <div
          style={{
            position: "absolute",
            left: 540 - 430,
            top: 540,
            width: 860,
            height: 860,
            borderRadius: 999,
            background: C[2],
            transform: `scale(${pop(f, c.from - 2)})`,
            boxShadow: "0 24px 50px rgba(60,20,0,.35)",
          }}
        />
      </Plane>
      <Word at={at(123.7)} y={350} size={112} color="#FFF6EA">
        يعطيك الصحة
      </Word>
      <Man
        clip="B"
        from={c.from}
        x={560}
        y={560 + (1 - ramp(f, c.from - 5, 13)) * 800}
        width={1050}
      />
      <Plane z={60}>
        <Torn y={1400} color="#FFF8EC" tilt={-1.5} />
        <Word at={at(124.7)} y={1560} size={118} color={C[0]}>
          بارك الله فيك
        </Word>
        <Word at={at(125.24)} y={1730} size={130} color={C[1]} face="serif">
          خويا
        </Word>
      </Plane>
    </Cam>
  );
};

// 16 ---------- The logo struck like a coin ----------
const Logo = () => {
  const f = useCurrentFrame() - talkFrames;
  const hit = 26;
  const spin = interpolate(f, [-4, hit], [-1080, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const size = interpolate(f, [-4, hit], [0.16, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const settle =
    f > hit ? Math.exp(-(f - hit) / 7) * Math.cos((f - hit) / 2.2) * 9 : 0;
  const sweep = ramp(f, hit + 14, 26, INOUT);
  const D = 840;
  const flat = Math.abs(Math.cos((spin * Math.PI) / 180));
  return (
    <AbsoluteFill>
      <Cam from={talkFrames} push={0.022}>
        <Paper color="#F4F2ED" crease light="50% 35%" />
        {[0, 1].map((i) => {
          const p = ramp(f, hit + i * 5, 30);
          return p > 0 && p < 1 ? (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 540 - 420,
                top: 800 - 420,
                width: D,
                height: D,
                borderRadius: 999,
                border: `${10 * (1 - p)}px solid ${G[1]}`,
                transform: `scale(${1 + p * 0.75})`,
                opacity: 1 - p,
              }}
            />
          ) : null;
        })}
        <Plane z={60}>
          <div
            style={{
              position: "absolute",
              left: 540 - D / 2,
              top: 800 - D / 2,
              width: D,
              height: D,
              transformStyle: "preserve-3d",
              transform: `perspective(2400px) translateY(${(1 - size) * -260}px) scale(${size}) rotateY(${spin + settle}deg)`,
            }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 999,
                  transform: `translateZ(${i * 3 - 18}px)`,
                  background: i % 2 ? "#8E6A30" : G[2],
                }}
              />
            ))}
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: "translateZ(19px)",
                borderRadius: 999,
                background: `linear-gradient(135deg, ${G[2]}, ${G[1]} 45%, #7A5A26 60%, ${G[2]})`,
                boxShadow:
                  f >= hit ? "0 50px 70px rgba(60,45,20,.4)" : undefined,
                backfaceVisibility: "hidden",
              }}
            >
              <Img
                src={img("logo.png")}
                style={{ position: "absolute", inset: 22, width: D - 44 }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 999,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: -200,
                    bottom: -200,
                    width: 190,
                    left: mix(-420, D + 260, sweep),
                    transform: "rotate(22deg)",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,246,222,.5), transparent)",
                  }}
                />
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 999,
                transform: "translateZ(-20px) rotateY(180deg)",
                backfaceVisibility: "hidden",
                background: `linear-gradient(135deg, ${G[2]}, ${G[1]})`,
                opacity: flat > 0 ? 1 : 0,
              }}
            />
          </div>
        </Plane>
        <Word at={talkFrames + 46} y={1400} size={74} color={P[0]} face="thin">
          الناس ما تعرفناش بالإشهار
        </Word>
        <Word
          at={talkFrames + 62}
          y={1535}
          size={112}
          color="#C4161C"
          move="rise"
        >
          تعرفنا بالخدمة
        </Word>
      </Cam>
    </AbsoluteFill>
  );
};

export type SceneSpec = {
  readonly id: string;
  readonly from: number;
  readonly how: "cut" | "torn" | "iris" | "side" | "drop";
  readonly cx?: number;
  readonly cy?: number;
  readonly Scene: React.FC;
};
const s = (
  id: string,
  Scene: React.FC,
  how: SceneSpec["how"],
  cx?: number,
  cy?: number,
): SceneSpec => ({ id, Scene, how, cx, cy, from: chapter(id).from });
export const SCENES: SceneSpec[] = [
  s("hook", Hook, "cut"),
  s("intro", Intro, "torn"),
  s("minute", Minute, "iris", 540, 780),
  s("king", King, "drop"),
  s("ask", Ask, "torn"),
  s("swap", Swap, "iris", 540, 620),
  s("signal", Signal, "cut"),
  s("people", People, "torn"),
  s("cups", Cups, "side"),
  s("proof", Proof, "torn"),
  s("take", Take, "iris", 540, 860),
  s("thanks", Thanks, "iris", 540, 1100),
  s("tag", Tag, "drop"),
  s("pen", Pen, "side"),
  s("bye", Bye, "iris", 540, 980),
  { id: "logo", Scene: Logo, how: "iris", cx: 540, cy: 980, from: talkFrames },
];
