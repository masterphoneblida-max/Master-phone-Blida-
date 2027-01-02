import { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import * as THREE from "three";
import {
  Air,
  Bokeh,
  clamp,
  IN,
  mix,
  type Move,
  OUT,
  pop,
  ramp,
  Say,
  Shaft,
  shake,
  SOFT,
} from "./film";
import { at, chapter, talkFrames } from "./timeline";
import {
  Box,
  Ground,
  Honor,
  Mirror,
  Person,
  Slab,
  Solid,
  Specks,
  type V3,
  World,
} from "./world";

const blend = (a: string, b: string, t: number) =>
  `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))).getHexString()}`;
const useClock = (id: string) => {
  const f = useCurrentFrame();
  const c = chapter(id);
  return { f, c, t: (f - c.from) / 30, u: (f - c.from) / (c.to - c.from) };
};

// 1 - morale falls down the shaft and breaks the ground
const Hook = () => {
  const { f } = useClock("hook");
  const hit = at(1.3);
  const y =
    f < hit
      ? mix(
          5.2,
          0,
          interpolate(f, [0, hit], [0, 1], {
            ...clamp,
            easing: Easing.in(Easing.poly(2.6)),
          }),
        )
      : 0;
  const [sx, sy] = shake(f, hit, 0.22);
  const after = ramp(f, hit, 50, OUT);
  return (
    <AbsoluteFill>
      <Air
        top="#AEB9C6"
        low="#2B323B"
        glow="rgba(235,242,250,.9)"
        at="50% 0%"
        reach="60% 55%"
      />
      <Shaft x={540} color="#F4F8FF" width={900} tilt={0} power={0.7} />
      <World
        cam={[
          sx + mix(-0.5, 0.5, after),
          mix(1.15, 3.9, after) + sy,
          mix(7.6, 9.4, after),
        ]}
        look={[0, mix(mix(3.1, 1.5, ramp(f, 0, hit, IN)), 1.45, after), 0]}
        roll={mix(0.05, 0, ramp(f, 0, hit + 6, SOFT))}
        light="#F3F7FF"
        lightFrom={[1.5, 12, 4]}
        power={4.2}
        fill={0.5}
        fog={["#7C8794", 8, 30]}
        env={0.7}
      >
        {Array.from({ length: 9 }, (_, i) =>
          [-1, 1].map((s) => (
            <Box
              key={`${i}${s}`}
              w={0.7}
              h={17}
              d={0.7}
              position={[s * (3.1 + (i % 2) * 0.3), 7, -i * 2.2 + 2]}
              color="#3E4650"
              rough={0.9}
            />
          )),
        )}
        <Ground color="#59636F" size={40} />
        <Solid
          k="moral"
          size={1.06}
          depth={0.5}
          position={[0, y, 0]}
          rotation={[
            mix(-0.5, 0, ramp(f, 0, hit, IN)) - (f > hit ? 0.05 : 0),
            mix(0.35, -0.08, ramp(f, 0, hit, Easing.linear)),
            f > hit
              ? -0.075 * pop(f, hit, 7)
              : mix(0.16, 0, ramp(f, 0, hit, IN)),
          ]}
          color="#F2F0EA"
          side="#8C9097"
          rough={0.55}
        />
        {f >= hit
          ? Array.from({ length: 34 }, (_, i) => {
              const r = (k: string) => random(`h${k}${i}`);
              const k = (f - hit) / 30;
              const a = r("a") * Math.PI * 2;
              const v = 2 + r("v") * 4;
              const s = 0.05 + r("s") * 0.16;
              return (
                <Box
                  key={i}
                  w={s}
                  h={s * 0.7}
                  d={s}
                  position={[
                    Math.cos(a) * (0.9 + v * k * 0.8),
                    Math.max(s / 3, (1.4 + r("u") * 4.4) * k - 6.5 * k * k),
                    Math.sin(a) * (0.5 + v * k * 0.8),
                  ]}
                  rotation={[k * 7 * r("x"), i, k * 6]}
                  color="#A4ACB6"
                  rough={0.9}
                />
              );
            })
          : null}
        {f >= at(1.46) - 6 ? (
          <Person
            position={[0, 0, 2.5]}
            turn={Math.PI}
            scale={0.92 * ramp(f, at(1.46) - 6, 8)}
          />
        ) : null}
        <Specks
          n={110}
          color="#FFFFFF"
          size={0.05}
          speed={-0.9}
          area={[6, 7, 6]}
        />
      </World>
      {f >= hit ? (
        <div
          style={{
            position: "absolute",
            left: 540 - 900,
            top: 1010,
            width: 1800,
            height: 420,
            background:
              "radial-gradient(ellipse 50% 50%, rgba(225,232,240,.85), transparent)",
            transform: `scale(${0.3 + after * 1.1})`,
            opacity: Math.exp(-(f - hit) / 14) * 0.8,
          }}
        />
      ) : null}
      <Bokeh color="#fff" n={6} seed="h" />
      <Say
        at={at(0.06)}
        y={1340}
        size={128}
        color={"#F4F8FB"}
        face="line"
        to={hit + 1}
      >
        أكثر حاجة
      </Say>
      <Say at={at(0.84)} y={1510} size={200} color={"#F4F8FB"} to={hit + 1}>
        تهبّط
      </Say>
      <Say at={at(1.46)} y={1600} size={150} color="#fff">
        الزبون
      </Say>
      <Say at={at(1.94)} y={1750} size={104} color="#DCE5EE" face="thin">
        الجزائري
      </Say>
    </AbsoluteFill>
  );
};

// 2 - opening the box: the problems are inside
const Rock: React.FC<{
  readonly position: V3;
  readonly spin: number;
  readonly s: number;
}> = ({ position, spin, s }) => (
  <mesh
    castShadow
    position={position}
    rotation={[spin, spin * 0.7, 0.3]}
    scale={s}
  >
    <icosahedronGeometry args={[0.5, 0]} />
    <meshStandardMaterial color="#1B1917" roughness={0.75} flatShading />
  </mesh>
);
const Buy = () => {
  const { f, t, u } = useClock("buy");
  const open = ramp(f, at(3.55), 20, SOFT);
  const out = at(4.72);
  return (
    <AbsoluteFill>
      <Air
        top="#7D7365"
        low="#241E17"
        glow={`rgba(255,214,150,${0.25 + open * 0.55})`}
        at="50% 52%"
      />
      <World
        cam={[mix(-2.6, 1.8, u), 3.1, 10.4 - t * 0.35]}
        look={[0, 1.75, 0]}
        light="#FFE2B4"
        lightFrom={[-6, 8, 4]}
        power={3.4}
        fill={0.45}
        fog={["#5A4F41", 9, 26]}
        env={0.55}
      >
        <Mirror color="#4A4035" strength={0.22}>
          <Box
            w={1.9}
            h={0.95}
            d={3.1}
            position={[0, 0.48, 0]}
            color="#EDE7DC"
            rough={0.65}
          />
          <Box
            w={1.72}
            h={0.04}
            d={2.92}
            position={[0, 0.95, 0]}
            color="#FFD08A"
            glow={0.9 * open}
          />
          <group
            position={[0, 1.02 + open * 1.15, -open * 1.5]}
            rotation={[-open * 1.0, 0, open * 0.12]}
          >
            <Box
              w={1.98}
              h={0.62}
              d={3.18}
              position={[0, 0, 0]}
              color="#F7F2E8"
              rough={0.6}
            />
          </group>
          {[0, 1, 2].map((i) => {
            const p = pop(f, out + i * 7, 12);
            return p > 0 ? (
              <Rock
                key={i}
                position={[
                  (i - 1) * 1.15 * p,
                  0.8 +
                    p * (1.75 + (i % 2) * 0.55) +
                    Math.sin(f / 9 + i * 2) * 0.05,
                  0.6 * p,
                ]}
                spin={f / 22 + i}
                s={p * 0.95}
              />
            ) : null;
          })}
        </Mirror>
        <Specks
          n={90}
          color="#FFE1B0"
          size={0.045}
          speed={0.4}
          area={[6, 5, 5]}
        />
      </World>
      <Say at={at(2.62)} y={190} size={104} color="#FFF4E2" face="thin">
        كي يشري
      </Say>
      <Say at={at(2.96)} y={340} size={165} color="#FFF4E2" to={out}>
        تليفون
      </Say>
      <Say at={at(3.4)} y={1520} x={745} size={150} color="#FFF4E2" to={out}>
        جديد
      </Say>
      <Say
        at={at(3.66)}
        y={1525}
        x={505}
        size={84}
        color="#F0D6AC"
        face="thin"
        to={out}
      >
        ولا
      </Say>
      <Say at={at(3.92)} y={1680} x={430} size={150} color="#F0D6AC" to={out}>
        مستعمل
      </Say>
      <Say at={out} y={340} size={165} color="#FFF4E2">
        يلقى
      </Say>
      <Say at={at(5.1)} y={1540} size={110} color="#F0D6AC" face="thin">
        هذي الحوايج
      </Say>
      <Say at={at(5.86)} y={1690} size={130} color="#FFF4E2">
        فيه
      </Say>
    </AbsoluteFill>
  );
};

// 3 - a tower too tired to stand
const Tower: React.FC<{
  readonly bend: number;
  readonly color: string;
  readonly lamp: number;
}> = ({ bend, color, lamp }) => {
  const seg = (i: number): React.ReactNode => {
    if (i === 9)
      return (
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.1, 20, 14]} />
          <meshStandardMaterial
            color="#FFDFD2"
            emissive="#FF5A3C"
            emissiveIntensity={lamp * 2}
          />
        </mesh>
      );
    const w = 0.46 - i * 0.04;
    return (
      <group rotation={[0, 0, -bend * (i > 2 ? 0.2 : 0.02)]}>
        {[-1, 1].map((a) =>
          [-1, 1].map((b) => (
            <Box
              key={`${a}${b}`}
              w={0.045}
              h={0.56}
              d={0.045}
              position={[a * w, 0.28, b * w]}
              color={color}
              metal={0.6}
            />
          )),
        )}
        {[-1, 1].map((b) => (
          <Box
            key={b}
            w={0.03}
            h={Math.hypot(0.56, w * 2)}
            d={0.03}
            position={[0, 0.28, b * w]}
            rotation={[0, 0, (i % 2 ? 1 : -1) * Math.atan2(w * 2, 0.56)]}
            color={color}
            metal={0.6}
          />
        ))}
        {[-1, 1].map((a) => (
          <Box
            key={a}
            w={0.03}
            h={0.03}
            d={w * 2}
            position={[a * w, 0.56, 0]}
            color={color}
            metal={0.6}
          />
        ))}
        <Box
          w={w * 2}
          h={0.03}
          d={0.03}
          position={[0, 0.56, w]}
          color={color}
          metal={0.6}
        />
        <group position={[0, 0.56, 0]}>{seg(i + 1)}</group>
      </group>
    );
  };
  return <>{seg(0)}</>;
};
const Weak = () => {
  const { f, t } = useClock("weak");
  const sick = at(6.95);
  return (
    <AbsoluteFill>
      <Air
        top="#93A2AE"
        low="#3A454E"
        glow="rgba(222,232,240,.75)"
        at="60% 32%"
      />
      <World
        cam={[-0.6 + t, 1, 9.5 - t * 1.3]}
        look={[0.35, 2.4, 0]}
        light="#E8F0F6"
        lightFrom={[5, 7, 2]}
        power={3}
        fog={["#7B8994", 9, 22]}
      >
        <Ground color="#5C6973" />
        <Tower
          bend={pop(f, sick - 3, 7) * 1.05 + Math.sin(f / 6) * 0.03}
          color="#1F262C"
          lamp={f < sick ? 1 : random(`l${f >> 1}`) > 0.6 ? 0.8 : 0.05}
        />
        <Person position={[-1.5, 0, 1.4]} turn={2.5} scale={0.75} />
        <Specks
          n={130}
          color="#E9F1F6"
          size={0.04}
          speed={-5}
          area={[9, 8, 6]}
          opacity={0.55}
        />
      </World>
      <Say at={at(6.38)} y={280} size={104} color="#131B21" face="thin">
        عندك الريزو
      </Say>
      <Say
        at={sick}
        y={1600}
        size={250}
        color="#F4F8FB"
        soft={Math.max(0, Math.sin(f / 3)) * 2}
      >
        عيّان
      </Say>
    </AbsoluteFill>
  );
};

// 4 - a slab as hot as iron from the forge
const Heat = () => {
  const { f, t } = useClock("heat");
  const h = ramp(f, at(7.6), 20, Easing.linear);
  return (
    <AbsoluteFill>
      <Air
        top="#4A1E0B"
        low="#180A04"
        glow={`rgba(255,120,40,${0.3 + h * 0.5})`}
        at="50% 50%"
        reach="62% 40%"
      />
      <World
        cam={[1.6 - t, 1.2, 7.4 - t * 1.2]}
        look={[0, 1.75, 0]}
        light="#FFB37A"
        lightFrom={[-4, 5, 5]}
        power={1.6}
        fill={0.3}
        room="#3A1A0C"
        env={0.5}
      >
        <Mirror color="#2B120A" strength={0.35}>
          <Slab
            position={[0, 1.72, 0]}
            rotation={[0, -0.35 + t * 0.3, 0]}
            color="#1A0E0A"
            glow={blend("#7A1202", "#FF6A14", h)}
            heat={0.15 + h * 1.15}
          />
        </Mirror>
        <Specks
          n={120}
          color="#FFB25E"
          size={0.07}
          speed={2.6}
          area={[4.4, 6, 3]}
          seed="e"
          opacity={h}
        />
      </World>
      <Say at={at(7.55)} y={260} size={110} color="#FFE3CC" face="thin">
        تليفون
      </Say>
      <Say at={at(7.95)} y={1640} size={260} color="#FFB27A">
        يسخن
      </Say>
    </AbsoluteFill>
  );
};

// 5 - a lens that never finds focus
const Dull = () => {
  const { f, t } = useClock("dull");
  const foc = 9 + Math.sin(f / 2.8) * 5;
  return (
    <AbsoluteFill>
      <Air top="#C9CCCB" low="#7F8482" glow="rgba(255,255,255,.6)" />
      <AbsoluteFill style={{ filter: `blur(${f < at(8.85) ? 0 : foc}px)` }}>
        <World
          cam={[0.8 - t * 0.4, 0.5, 6.2]}
          look={[0, 0.1, 0]}
          light="#FFFFFF"
          power={2.2}
          fill={0.7}
        >
          <group rotation={[1.05, 0, -0.55 + t * 0.25]}>
            {[1.5, 1.28, 1.05, 0.82].map((r, i) => (
              <mesh key={r} castShadow position={[0, i * 0.16, 0]}>
                <cylinderGeometry args={[r, r, 0.3, 72]} />
                <meshStandardMaterial
                  color={["#8A9092", "#5C6163", "#B5BBBC", "#E9EEEE"][i]}
                  metalness={0.5}
                  roughness={i === 3 ? 0.65 : 0.4}
                />
              </mesh>
            ))}
          </group>
        </World>
      </AbsoluteFill>
      <Say at={at(8.34)} y={260} size={150} color="#22282A">
        والكاميرا
      </Say>
      <Say at={at(8.96)} y={1640} size={230} color="#3A4143" soft={foc * 0.55}>
        عادية
      </Say>
    </AbsoluteFill>
  );
};

// 6 - the monolith
const Reveal = () => {
  const { f, t, u } = useClock("reveal");
  const on = ramp(f, at(9.66), 26, SOFT);
  return (
    <AbsoluteFill>
      <Air
        top={blend("#5F7E89", "#F1F5F5", on)}
        low={blend("#1E3039", "#A9C6CF", on)}
        glow="rgba(255,255,255,.9)"
        at="50% 40%"
      />
      <Shaft x={250} color="#FFFFFF" width={760} tilt={-14} power={0.55 * on} />
      <World
        cam={[
          mix(-3.2, 1.4, ramp(u, 0, 1, SOFT)),
          mix(0.5, 1.5, u),
          mix(7.4, 11.2, ramp(u, 0, 1, OUT)),
        ]}
        look={[0, mix(2.1, 3.05, u), 0]}
        light="#FFFFFF"
        lightFrom={[mix(6, -5, on), 8, 6]}
        power={mix(0.6, 2.8, on)}
        fill={mix(0.15, 0.55, on)}
        fog={["#C3D5DA", 14, 34]}
        env={mix(0.25, 0.85, on)}
      >
        <Mirror color="#B4CBD2" strength={0.3} size={60}>
          <Honor
            position={[0, 2.72, 0]}
            scale={1.62}
            rotation={[
              0,
              mix(-1.15, 0.24, ramp(f, at(9.6), 46, OUT)) + t * 0.03,
              0,
            ]}
          />
        </Mirror>
        <Person
          position={[1.75, 0, 1.5]}
          turn={-2.5}
          scale={0.85}
          color="#1B3038"
        />
        <Specks n={70} color="#FFFFFF" size={0.05} speed={0.3} />
      </World>
      <Say at={at(9.68)} y={165} size={100} color="#17333D" face="thin">
        وكي تحكم
      </Say>
      <Say at={at(10.28)} y={315} size={170} color="#17333D">
        الأونر
      </Say>
      <Say at={at(10.95)} y={1745} size={150} color="#17333D">
        في يدّك
      </Say>
    </AbsoluteFill>
  );
};

// 7 - flying low over the lenses
const Know = () => {
  const { u } = useClock("know");
  const k = ramp(u, 0, 1, Easing.linear);
  return (
    <AbsoluteFill>
      <Air
        top="#0E2A33"
        low="#4F7D8B"
        glow="rgba(190,226,236,.5)"
        at="70% 20%"
      />
      <World
        cam={[mix(0.9, -0.85, k), mix(-0.55, 1.05, k), mix(1.35, 1.75, k)]}
        look={[mix(-0.25, -0.2, k), mix(0.75, 1.1, k), 0.1]}
        roll={mix(-0.35, 0.12, k)}
        fov={40}
        light="#FFF6E6"
        lightFrom={[mix(-5, 4, k), 5, 4]}
        power={2.6}
        fill={0.25}
        env={1}
      >
        <Honor />
      </World>
      <AbsoluteFill
        style={{
          background: "linear-gradient(transparent 62%, rgba(8,28,36,.88) 92%)",
        }}
      />
      <Say at={at(11.58)} y={1540} size={190} color="#F3FAFB">
        تفهم مليح
      </Say>
      <Say at={at(11.85)} y={1710} size={104} color="#CFE6EC" face="thin">
        وش راني نقول لك
      </Say>
    </AbsoluteFill>
  );
};

// 8 - the chip lights a whole city of circuits
const Chip = () => {
  const { f, t, u } = useClock("chip");
  const land = at(13.12);
  const p = ramp(f, land - 9, 9, IN);
  const live = ramp(f, land, 26, OUT);
  const traces = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => {
        const side = i % 4;
        const o = ((i >> 2) - 5) * 0.2;
        return {
          side,
          o,
          len: 1.6 + random(`c${i}`) * 3.4,
          turn: random(`d${i}`) - 0.5,
        };
      }),
    [],
  );
  const [sx, sy] = shake(f, land, 0.07);
  return (
    <AbsoluteFill>
      <Air
        top="#1C3550"
        low="#0A1626"
        glow={`rgba(150,200,240,${0.25 + live * 0.35})`}
        at="50% 45%"
      />
      <World
        cam={[mix(-3.4, 2.6, u) + sx, 4.6 + sy, 6.3 - t * 0.35]}
        look={[0, 0.1, 0]}
        light="#DCEBFA"
        lightFrom={[-5, 6, -3]}
        power={2.6}
        fill={0.35}
        fog={["#1A3049", 7, 17]}
        env={0.6}
      >
        <Ground color="#14263B" size={30} rough={0.5} />
        {traces.map(({ side, o, len, turn }, i) => {
          const g = Math.max(0.001, ramp(f, land + (i % 7), 20));
          const a = (side * Math.PI) / 2;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <Box
                w={0.035}
                h={0.02}
                d={len * g}
                position={[o, 0.02, 1.15 + (len * g) / 2]}
                color="#CDE6FA"
                metal={0.9}
                rough={0.25}
                glow={0.35 * live}
              />
              <Box
                w={0.26 + Math.abs(turn) * 0.5}
                h={0.12 + Math.abs(turn) * 0.9}
                d={0.26}
                position={[
                  o * 2.1 + turn * 0.3,
                  0.1 + Math.abs(turn) * 0.35,
                  1.6 + len * 1.1,
                ]}
                color={i % 3 ? "#26405C" : "#9FB6CC"}
                metal={0.5}
                rough={0.35}
              />
            </group>
          );
        })}
        <group
          position={[0, mix(5, 0.19, p), 0]}
          rotation={[(1 - p) * 0.5, (1 - p) * 1.4, 0]}
        >
          <Box
            w={2.1}
            h={0.2}
            d={2.1}
            position={[0, 0, 0]}
            color="#22384F"
            metal={0.3}
          />
          <Box
            w={1.62}
            h={0.16}
            d={1.62}
            position={[0, 0.17, 0]}
            color="#C5D0DB"
            metal={1}
            rough={0.24}
          />
          <Box
            w={1.2}
            h={0.01}
            d={0.02}
            position={[0, 0.256, -0.58]}
            color="#6E7C8A"
          />
          <Box
            w={1.2}
            h={0.01}
            d={0.02}
            position={[0, 0.256, 0.58]}
            color="#6E7C8A"
          />
        </group>
      </World>
      <Say at={at(12.88)} y={250} size={104} color="#BBD6EE" face="thin">
        يجي في
      </Say>
      <Say at={at(13.3)} y={400} size={142} color="#F3F9FF">
        Snapdragon
      </Say>
      <Say at={at(14.0)} y={1480} x={330} size={270} color="#F3F9FF">
        8s
      </Say>
      <Say at={at(14.5)} y={1500} x={720} size={165} color="#9CC8EE">
        Gen 3
      </Say>
    </AbsoluteFill>
  );
};

// 9 - cold grows around the phone
const Cool = () => {
  const { f, t, u } = useClock("cool");
  const crystals = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const r = (k: string) => random(`i${k}${i}`);
        const a = r("a") * Math.PI * 2;
        const d = 1.25 + r("d") * 2.1;
        return {
          p: [Math.cos(a) * d, 0, Math.sin(a) * d * 0.8 - 0.35] as V3,
          h: 0.7 + r("h") * 2.3,
          r: 0.13 + r("r") * 0.2,
          tilt: [Math.sin(a) * 0.35, r("t"), -Math.cos(a) * 0.35] as V3,
          wait: d * 7,
        };
      }),
    [],
  );
  const go = at(15.7);
  return (
    <AbsoluteFill>
      <Air
        top="#EAF5FA"
        low="#7DB0CB"
        glow="rgba(255,255,255,.95)"
        at="50% 34%"
      />
      <World
        cam={[mix(2.4, -1.8, u), 1.4 + t * 0.3, 9.2 - t * 0.5]}
        look={[0, 1.85, 0]}
        light="#FFFFFF"
        lightFrom={[5, 8, 5]}
        power={2.6}
        fill={0.6}
        fog={["#CBE3EE", 10, 24]}
        env={1}
      >
        <Mirror color="#CFE6F0" strength={0.3}>
          <Honor
            position={[0, 1.78, 0]}
            rotation={[0, -0.4 + t * 0.35, 0]}
            scale={1.05}
          />
          {crystals.map(({ p, h, r, tilt, wait }, i) => {
            const g = Math.max(0.001, pop(f, go + wait - 12, 15));
            return (
              <mesh
                key={i}
                castShadow
                position={[p[0], (h * g) / 2 - 0.05, p[2]]}
                rotation={tilt}
                scale={[g, g, g]}
              >
                <cylinderGeometry args={[r * 0.25, r, h, 6]} />
                <meshPhysicalMaterial
                  color="#BFE4F5"
                  roughness={0.08}
                  metalness={0.05}
                  transparent
                  opacity={0.72}
                  flatShading
                  envMapIntensity={1.5}
                />
              </mesh>
            );
          })}
        </Mirror>
        <Specks
          n={170}
          color="#FFFFFF"
          size={0.07}
          speed={-0.7}
          area={[9, 7, 7]}
        />
      </World>
      <Say at={at(15.3)} y={230} size={104} color="#17445C" face="thin">
        ومدعّم
      </Say>
      <Say at={at(15.72)} y={390} size={185} color="#17445C">
        تبريد مليح
      </Say>
      <Say at={at(16.66)} y={1710} size={170} color={"#123E55"}>
        بالبزّاف
      </Say>
      <Bokeh color="#fff" n={8} seed="c" />
    </AbsoluteFill>
  );
};

// 10 - the thermometer goes down
const Mercury = () => {
  const { f, t, u } = useClock("mercury");
  const fall = ramp(f, at(18.5), 32, SOFT);
  const tone = (a: string, b: string) => blend(a, b, fall);
  const ink = fall > 0.4 ? "#17333D" : "#FFEBDD";
  const h = mix(4.15, 0.55, fall);
  return (
    <AbsoluteFill>
      <Air
        top={tone("#C4683A", "#D9E9F0")}
        low={tone("#4B1D0C", "#86A9BA")}
        glow={tone("#FFB98A", "#FFFFFF")}
        at="50% 40%"
        reach="60% 36%"
      />
      <World
        cam={[mix(-2.2, 1.6, u), mix(3.6, 1.5, fall), 10.5 - t * 0.4]}
        look={[0, mix(3.1, 2.0, fall), 0]}
        light="#FFFFFF"
        power={2.8}
        fill={0.5}
        fog={[tone("#8E4526", "#BFD6E0"), 12, 28]}
        env={0.9}
      >
        <Ground color={tone("#7A3A1E", "#AFCAD6")} size={44} />
        <mesh position={[0, 0.62, 0]} castShadow>
          <sphereGeometry args={[0.62, 48, 32]} />
          <meshStandardMaterial
            color={tone("#E2501C", "#4F9CC4")}
            roughness={0.15}
            metalness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.9 + h / 2, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, h, 40]} />
          <meshStandardMaterial
            color={tone("#E2501C", "#4F9CC4")}
            roughness={0.15}
            metalness={0.25}
          />
        </mesh>
        <mesh position={[0, 3.1, 0]}>
          <capsuleGeometry args={[0.36, 4.5, 12, 48]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.24}
            roughness={0.03}
            envMapIntensity={2.4}
            depthWrite={false}
          />
        </mesh>
        {Array.from({ length: 15 }, (_, i) => (
          <Box
            key={i}
            w={i % 5 ? 0.24 : 0.44}
            h={0.035}
            d={0.035}
            position={[0.62 + (i % 5 ? 0 : 0.1), 1.35 + i * 0.26, 0]}
            color={tone("#FFE2CF", "#264856")}
          />
        ))}
        <Person
          position={[-1.35, 0, 0.9]}
          turn={2.4}
          scale={1}
          color={tone("#2A0F06", "#1B2F38")}
          arm={ramp(f, at(19.3), 12) * 2.6}
        />
      </World>
      <Say at={at(17.56)} y={225} size={96} color={ink} face="thin">
        يعني المشكل تاع
      </Say>
      <Say at={at(18.24)} y={380} size={190} color={ink}>
        السخانة
      </Say>
      <Say at={at(18.84)} y={1600} size={200} color={ink}>
        قليل
      </Say>
      <Say at={at(19.3)} y={1755} size={104} color={ink} face="thin">
        وين تتلاقى بيه
      </Say>
    </AbsoluteFill>
  );
};

// 11 - the signal bars go down like dominoes when they are needed most
const barH = [1, 1.75, 2.5, 3.25, 4];
const Fall = () => {
  const { f, t, u } = useClock("fall");
  const go = at(22.1);
  return (
    <AbsoluteFill>
      <Air
        top="#8A95A0"
        low="#2A323A"
        glow="rgba(214,222,230,.75)"
        at="30% 30%"
      />
      <World
        cam={[mix(-2.2, 1.2, u), 1.3, 10.6 - t * 0.6]}
        look={[0.2, 2, 0]}
        roll={mix(0, 0.05, u)}
        light="#E9EFF5"
        lightFrom={[-6, 7, 4]}
        power={3}
        fog={["#6D7882", 10, 24]}
      >
        <Ground color="#535E68" />
        {[...barH].reverse().map((h, i) => {
          const s = go + i * 6;
          const k = interpolate(f, [s, s + 13], [0, 1], {
            ...clamp,
            easing: IN,
          });
          const x = -2.3 + i * 1.05;
          const end = i === 4 ? 1.5 : 1.02 + i * 0.07;
          return (
            <group
              key={h}
              position={[x + 0.28, 0, -0.2]}
              rotation={[0, 0, -k * end]}
            >
              <Box
                w={0.56}
                h={h}
                d={0.56}
                position={[-0.28, h / 2, 0]}
                color={blend("#E8EDF1", "#59636D", k)}
                rough={0.35}
              />
            </group>
          );
        })}
        <Person
          position={[2.75, 0, 1.4]}
          turn={-1.9}
          scale={0.95}
          arm={ramp(f, at(22.6), 9) * 2.5}
        />
        <Specks
          n={120}
          color="#DDE5EB"
          size={0.045}
          speed={-3}
          area={[9, 8, 6]}
          opacity={0.5}
        />
      </World>
      <Say at={at(21.68)} y={250} size={110} color="#12181D" face="thin">
        كي تطيح لك
      </Say>
      <Say at={at(22.16)} y={420} size={230} color="#12181D">
        الريزو
      </Say>
      <Say at={at(22.56)} y={1545} size={104} color="#DFE7ED" face="thin">
        وقت اللي تكون
      </Say>
      <Say at={at(23.16)} y={1705} size={180} color="#FFFFFF">
        محتاجه
      </Say>
    </AbsoluteFill>
  );
};

// 12 - golden hour
const Like = () => {
  const { f, t, u } = useClock("like");
  const on = at(24.56);
  const up = ramp(f, on - 4, 16, OUT);
  return (
    <AbsoluteFill>
      <Air
        top="#E8C486"
        low="#7A4F20"
        glow="rgba(255,244,214,.95)"
        at="50% 44%"
        reach="58% 30%"
      />
      <World
        cam={[mix(1.8, -1.2, u), 1.2, 9.6 - t * 0.6]}
        look={[0, 1.95, 0]}
        light="#FFE9BE"
        lightFrom={[4, 6, 6]}
        power={4}
        fill={0.75}
        fog={["#C79A58", 11, 26]}
        env={0.9}
        room="#7A5A30"
      >
        <Mirror color="#B98A4A" strength={0.35}>
          <Honor
            position={[0, 2.05, -1.5]}
            rotation={[0, 0.5 - t * 0.4, 0]}
            scale={1.22}
          />
          <Solid
            k="liked"
            size={1.08}
            position={[0, mix(6.5, 0.05, up), 0.9]}
            rotation={[0, mix(0.3, -0.06, up), 0]}
            depth={0.3}
            color="#FFFDF6"
            side="#8A5A1E"
            metal={0.35}
            rough={0.3}
          />
        </Mirror>
        <Specks n={130} color="#FFF0C8" size={0.06} speed={0.5} />
      </World>
      <Say at={at(24.06)} y={300} size={130} color="#4A2C0C" face="line">
        هذي حاجة
      </Say>
      <Say at={at(25.02)} y={1620} size={200} color="#FFF6E0">
        بزّاف
      </Say>
      <Bokeh color="#FFF3CF" n={9} seed="g" />
    </AbsoluteFill>
  );
};

// 13 - the phone is the tower of the city
const Arc: React.FC<{
  readonly to: V3;
  readonly p: number;
  readonly top: V3;
  readonly pulse: number;
}> = ({ to, p, top, pulse }) => {
  const curve = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(...top),
        new THREE.Vector3(
          (top[0] + to[0]) / 2,
          top[1] + 1.6,
          (top[2] + to[2]) / 2,
        ),
        new THREE.Vector3(...to),
      ),
    [to, top],
  );
  const geo = useMemo(
    () => new THREE.TubeGeometry(curve, 48, 0.022, 6),
    [curve],
  );
  geo.setDrawRange(0, Math.floor((geo.index!.count * p) / 36) * 36);
  const dot = curve.getPoint((pulse % 1) * p);
  return (
    <>
      <mesh geometry={geo}>
        <meshBasicMaterial color="#F4FFF6" />
      </mesh>
      {p > 0.98 ? (
        <mesh position={dot}>
          <sphereGeometry args={[0.07, 14, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      ) : null}
    </>
  );
};
const TOP: V3 = [0, 5, 0];
const City = () => {
  const { f, u } = useClock("city");
  const go = at(27.5);
  const firm = at(29.76);
  const houses = useMemo(
    () =>
      Array.from({ length: 120 }, (_, i) => {
        const gx = (i % 12) - 5.5;
        const gz = Math.floor(i / 12) - 5.5;
        const r = (k: string) => random(`t${k}${i}`);
        const d = Math.hypot(gx, gz);
        return {
          x: gx * 1.05 + (r("x") - 0.5) * 0.25,
          z: gz * 1.05 + (r("z") - 0.5) * 0.25,
          h: 0.35 + r("h") * r("g") * 2.3,
          w: 0.5 + r("w") * 0.3,
          d,
        };
      }).filter((h) => h.d > 1.4),
    [],
  );
  const nodes = useMemo(
    () => [14, 23, 36, 47, 58, 69, 80, 87].map((i) => houses[i]),
    [houses],
  );
  const [sx, sy] = shake(f, firm, 0.06);
  const a = mix(-0.7, 0.75, ramp(u, 0, 1, Easing.bezier(0.3, 0, 0.5, 1)));
  return (
    <AbsoluteFill>
      <Air
        top="#DDF0DF"
        low="#2E6B55"
        glow="rgba(255,250,224,.95)"
        at="64% 30%"
        reach="60% 34%"
      />
      <World
        cam={[
          Math.sin(a) * 12.5 + sx,
          mix(7.6, 4.6, u) + sy,
          Math.cos(a) * 12.5,
        ]}
        look={[0, mix(2.5, 2.9, u), 0]}
        light="#FFF3D2"
        lightFrom={[7, 7, 5]}
        power={3.4}
        fill={0.6}
        fog={["#A5CDB4", 12, 27]}
        env={0.7}
        span={9}
      >
        <Ground color="#4C8A70" size={46} />
        {houses.map((h, i) => {
          const g = Math.max(0.001, ramp(f, at(25.4) - 6 + h.d * 1.6, 16));
          return (
            <Box
              key={i}
              w={h.w}
              h={h.h * g}
              d={h.w}
              position={[h.x, (h.h * g) / 2, h.z]}
              color={i % 4 ? "#DDEADF" : "#8DBBA3"}
              rough={0.7}
            />
          );
        })}
        <Honor
          position={[0, 2.6 + (1 - ramp(f, at(25.4), 24, OUT)) * 4, 0]}
          rotation={[0, a * 0.75, 0]}
          scale={1.5}
        />
        {nodes.map((n, i) => {
          const p = ramp(f, go + i * 4, 16, SOFT);
          return p > 0 ? (
            <Arc
              key={i}
              top={TOP}
              to={[n.x, n.h + 0.05, n.z]}
              p={p}
              pulse={(f - go) / 26 + i * 0.3}
            />
          ) : null;
        })}
        {nodes.map((n, i) => {
          const p = pop(f, go + 14 + i * 4, 11);
          return (
            <mesh
              key={i}
              position={[n.x, n.h + 0.05, n.z]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={p * (f > firm ? 1.25 : 1)}
            >
              <ringGeometry args={[0.2, 0.32, 32]} />
              <meshBasicMaterial color="#F4FFF6" />
            </mesh>
          );
        })}
      </World>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(transparent 58%, rgba(10,52,38,.86) 92%)",
        }}
      />
      <Say
        at={at(25.4)}
        y={215}
        size={100}
        color="#123A2D"
        face="thin"
        to={at(27.45)}
      >
        الأونر الريزو
      </Say>
      <Say
        at={at(26.22)}
        y={215 + 150}
        size={110}
        color="#123A2D"
        face="line"
        to={at(27.45)}
      >
        دارو له
      </Say>
      <Say at={at(26.48)} y={1610} size={215} color="#FFFFFF" to={at(27.45)}>
        نظام ذكي
      </Say>
      <Say
        at={at(27.5)}
        y={215}
        size={104}
        color="#123A2D"
        face="thin"
        to={at(29.3)}
      >
        حيعاون
      </Say>
      <Say at={at(27.86)} y={370} size={170} color="#123A2D" to={at(29.3)}>
        الشبكة
      </Say>
      <Say at={at(28.36)} y={1610} size={190} color="#FFFFFF" to={at(29.3)}>
        والاتصال
      </Say>
      <Say at={at(29.34)} y={370} size={120} color="#123A2D" face="line">
        يبقاو
      </Say>
      <Say at={at(29.76)} y={1610} size={240} color="#FFFFFF">
        ثابتين
      </Say>
    </AbsoluteFill>
  );
};

// 14 - the name, as large as a building
const Name = () => {
  const { f, t, u } = useClock("name");
  const two = at(38.3);
  const g = ramp(f, at(37.68), 22, OUT);
  return (
    <AbsoluteFill>
      <Air top="#F4F3EF" low="#B9C4C8" glow="rgba(255,255,255,1)" />
      <World
        cam={[mix(-3.6, 0.8, ramp(u, 0, 1, OUT)), 1.5, 11.6 - t * 0.5]}
        look={[0, 2.35, 0]}
        light="#FFFFFF"
        lightFrom={[-6, 9, 5]}
        power={2.8}
        fill={0.65}
        fog={["#D9DEDF", 14, 32]}
        env={0.9}
      >
        <Mirror color="#DADDDD" strength={0.28} size={60}>
          <Solid
            k="n200"
            size={2.9}
            depth={0.28}
            position={[0, 0.02, -1.3]}
            color="#FFFFFF"
            side="#9DB9C2"
            rough={0.35}
          />
          <Honor
            position={[mix(4.5, 0.2, g), 1.85, 0.7]}
            rotation={[0, mix(-1.8, -0.28, g) + t * 0.05, 0]}
            scale={1.08}
          />
        </Mirror>
        <Person
          position={[-1.75, 0, 1.8]}
          turn={2.6}
          scale={0.8}
          color="#23343A"
        />
      </World>
      <Say at={at(37.0)} y={270} size={104} color="#1E3A44" face="thin">
        نقول لكم هذا
      </Say>
      <Say at={at(37.95)} y={430} size={180} color="#1E3A44">
        الأونر
      </Say>
      <Say at={two} y={1690} x={375} size={190} color="#1E3A44">
        200
      </Say>
      <Say at={at(38.86)} y={1690} x={735} size={190} color="#3E7F92">
        Pro
      </Say>
    </AbsoluteFill>
  );
};

// 15 - the bars stand again
const Full = () => {
  const { f, t } = useClock("full");
  return (
    <AbsoluteFill>
      <Air top="#CDEBD6" low="#1F6A50" glow="rgba(255,255,240,.85)" />
      <World
        cam={[-1.4 + t * 1.6, 1.2, 9.4]}
        look={[0, 2, 0]}
        light="#FFF8DF"
        power={3}
        fill={0.6}
        env={0.8}
        fog={["#93C7AB", 11, 24]}
      >
        <Mirror color="#5FA384" strength={0.35}>
          {barH.map((h, i) => {
            const g = Math.max(0.001, pop(f, at(39.55) - 5 + i * 2, 11));
            return (
              <Box
                key={h}
                w={0.62}
                h={h * g * 0.92}
                d={0.62}
                position={[-1.7 + i * 0.85, (h * g * 0.92) / 2, 0]}
                color={blend("#F3FFF5", "#0F5C43", i / 5)}
                rough={0.25}
                metal={0.25}
              />
            );
          })}
        </Mirror>
      </World>
      <Say at={at(39.72)} y={300} size={190} color="#0E3D2D">
        الريزو
      </Say>
      <Say at={at(40.06)} y={1640} size={250} color="#FFFFFF">
        مليح
      </Say>
    </AbsoluteFill>
  );
};

// 16 - the flame is put out
const Snuff = () => {
  const { f, t, u } = useClock("snuff");
  const out = at(41.3);
  const on = f < out ? 1 : Math.max(0, 1 - (f - out) / 5);
  const fl = 1 + Math.sin(f * 1.3) * 0.06;
  const tone = (a: string, b: string) => blend(a, b, 1 - on);
  const gone = at(42.1);
  return (
    <AbsoluteFill>
      <Air
        top={tone("#5A2A12", "#5E7480")}
        low={tone("#1A0B05", "#1D2930")}
        glow={tone("#F08A3C", "#9FB7C2")}
        at="50% 36%"
        reach="52% 30%"
      />
      <World
        cam={[mix(-1.5, 1.1, u), 2.5, 7.2 - t * 0.35]}
        look={[0, 2.15, 0]}
        light={tone("#FFC68E", "#DCE9F0")}
        lightFrom={[3, 7, 5]}
        power={1.9}
        fill={0.4}
        env={0.5}
        fog={[tone("#3B1A0B", "#3B4B54"), 9, 22]}
      >
        <Mirror color={tone("#3A1D10", "#4B5C66")} strength={0.3}>
          <mesh castShadow position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.62, 0.66, 1.9, 64]} />
            <meshStandardMaterial
              color={tone("#F5D9BC", "#DDE4E6")}
              roughness={0.55}
            />
          </mesh>
          <Box
            w={0.04}
            h={0.24}
            d={0.04}
            position={[0, 2.0, 0]}
            color="#15100C"
          />
          {on > 0 ? (
            <group position={[0, 2.12, 0]} scale={[on * fl, on * (2 - fl), on]}>
              {[
                [0.3, "#FF7A1E", 0.55],
                [0.2, "#FFC457", 0.85],
                [0.1, "#FFF6DC", 1],
              ].map(([r, c, o]) => (
                <mesh
                  key={String(c)}
                  position={[0, Number(r) * 1.7, Number(r) * -0.2]}
                  scale={[1, 2.3, 1]}
                >
                  <sphereGeometry args={[Number(r), 24, 20]} />
                  <meshBasicMaterial
                    color={String(c)}
                    transparent
                    opacity={Number(o)}
                    depthWrite={false}
                  />
                </mesh>
              ))}
            </group>
          ) : null}
        </Mirror>
        {on > 0 ? (
          <pointLight
            position={[0, 2.7, 0.8]}
            color="#FFA24E"
            intensity={18 * on * fl}
            distance={9}
          />
        ) : null}
      </World>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(transparent 62%, rgba(10,14,18,.72) 90%)",
        }}
      />
      {f >= out
        ? Array.from({ length: 11 }, (_, i) => {
            const k = (f - out - i * 3) / 30;
            return k > 0 ? (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 540 - 70 + Math.sin(k * 3.2 + i * 0.6) * 60 * k,
                  top: 830 - k * 420,
                  width: 110,
                  height: 150,
                  borderRadius: 999,
                  background: "#E8EFF2",
                  opacity: Math.max(0, 0.3 - k * 0.16),
                  filter: "blur(24px)",
                  transform: `scale(${0.5 + k * 1.3})`,
                }}
              />
            ) : null;
          })
        : null}
      <Say at={at(40.46)} y={280} size={200} color="#FFEBDD">
        السخانة
      </Say>
      <Say
        at={at(41.06)}
        y={1500}
        size={110}
        color="#F3E3D6"
        face="thin"
        to={at(41.9)}
      >
        ماكش
      </Say>
      <Say at={at(41.35)} y={1660} size={190} color="#FFFFFF" to={at(41.9)}>
        حتشوفها
      </Say>
      <Say at={at(41.94)} y={1500} size={110} color="#DCE8EE" face="thin">
        وماكش
      </Say>
      <Say at={gone} y={1660} size={160} color="#FFFFFF">
        حتتلاقى بها
      </Say>
    </AbsoluteFill>
  );
};

// 17 - through the lens, into another world
const planetMap = () => {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#7FA9B5";
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 420; i++) {
    const r = (k: string) => random(`p${k}${i}`);
    g.fillStyle = ["#CFE5EA", "#4F7C8A", "#E9F3F4", "#335C6B", "#B9D5DC"][
      i % 5
    ];
    g.globalAlpha = 0.09 + r("o") * 0.13;
    g.beginPath();
    g.ellipse(
      r("x") * 1024,
      r("y") * 512,
      60 + r("w") * 230,
      5 + r("h") * 20,
      (r("t") - 0.5) * 0.35,
      0,
      7,
    );
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const LensIn = () => {
  const { f, c } = useClock("lens");
  const k = interpolate(f, [c.from - 4, at(44.95)], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.55, 0, 0.75, 0.3),
  });
  return (
    <AbsoluteFill>
      <Air top="#CFE2E6" low="#5F8C99" glow="rgba(255,255,255,.9)" />
      <World
        cam={[mix(1.7, -0.248, k), mix(0.4, 0.784, k), mix(5.6, 0.85, k)]}
        look={[
          mix(0, -0.248, Math.min(1, k * 2.2)),
          mix(0.1, 0.784, Math.min(1, k * 2.2)),
          0,
        ]}
        roll={mix(-0.12, 0.5, k)}
        fov={38}
        light="#FFF7E8"
        power={2.5}
        fill={0.4}
        env={1}
      >
        <Honor />
      </World>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(transparent 58%, rgba(14,44,54,.86) 92%)",
        }}
      />
      <Say
        at={at(43.24)}
        y={1470}
        size={104}
        color={"#E6F3F6"}
        face="thin"
        to={at(44.9)}
      >
        وحتى تتمتّع
      </Say>
      <Say at={at(44.0)} y={1640} size={200} color={"#FFFFFF"} to={at(44.6)}>
        بكاميرات
      </Say>
      <Say at={at(44.6)} y={1640} size={200} color="#FFFFFF" to={at(45.1)}>
        وبورتري
      </Say>
    </AbsoluteFill>
  );
};
const Planet = () => {
  const f = useCurrentFrame();
  const from = at(45.05);
  const t = (f - from) / 30;
  const map = useMemo(planetMap, []);
  return (
    <AbsoluteFill>
      <Air
        top="#0C1830"
        low="#1F3A5C"
        glow="rgba(255,206,140,.55)"
        at="78% 24%"
        reach="46% 26%"
      />
      <World
        cam={[0, 0.6, 9 - t * 0.9]}
        look={[0, 1.2, 0]}
        light="#FFE3B8"
        lightFrom={[6, 4, -1.5]}
        power={5}
        fill={0.35}
        env={0.12}
      >
        <Specks
          n={260}
          color="#FFFFFF"
          size={0.05}
          speed={0.02}
          area={[14, 18, 3]}
          seed="st"
        />
        <mesh position={[0, 2.5, -2.5]} rotation={[0.25, f / 70, 0.3]}>
          <sphereGeometry args={[2.35, 72, 48]} />
          <meshStandardMaterial map={map} roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.5, -2.5]} rotation={[1.28, 0.28, 0]}>
          <ringGeometry args={[2.9, 3.9, 120]} />
          <meshStandardMaterial
            color="#F1D9AE"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            emissive="#F1D9AE"
            emissiveIntensity={0.12}
          />
        </mesh>
        <mesh position={[0, -4.55, 0.5]} receiveShadow>
          <sphereGeometry args={[3.6, 64, 40]} />
          <meshStandardMaterial color="#8797A8" roughness={1} />
        </mesh>
        <Person
          position={[0.1, -0.97, 0.6]}
          turn={Math.PI}
          scale={0.8}
          color="#0A0F18"
        />
      </World>
      <Say at={at(45.18)} y={250} size={110} color="#FBE7C6" face="thin">
        من عالم
      </Say>
      <Say at={at(45.62)} y={1600} size={190} color="#FFF7E8">
        واحد آخر
      </Say>
    </AbsoluteFill>
  );
};

// 18 - the price board never stands still (no figure is invented)
const Price = () => {
  const { f, t } = useClock("price");
  return (
    <AbsoluteFill>
      <Air
        top="#8C2030"
        low="#2A070E"
        glow="rgba(255,150,140,.5)"
        at="50% 44%"
      />
      <World
        cam={[1.8 - t * 1.6, 1.9, 11.8]}
        look={[0, 2, 0]}
        light="#FFD9D0"
        lightFrom={[-4, 7, 6]}
        power={3}
        fill={0.45}
        env={0.6}
        fog={["#5A1420", 10, 24]}
      >
        <Mirror color="#4A101B" strength={0.35}>
          <Box
            w={4.5}
            h={2.2}
            d={0.5}
            position={[0, 2, -0.1]}
            color="#1B0C10"
            rough={0.4}
          />
          {[0, 1, 2, 3].map((i) => {
            const k = (((f * 0.13 + i * 0.37) % 1) + 1) % 1;
            return (
              <group key={i} position={[-1.58 + i * 1.05, 2, 0.2]}>
                <Box
                  w={0.96}
                  h={0.78}
                  d={0.05}
                  position={[0, 0.42, 0]}
                  color="#F6EAE4"
                  rough={0.5}
                />
                <Box
                  w={0.96}
                  h={0.78}
                  d={0.05}
                  position={[0, -0.42, 0]}
                  color="#E9D9D2"
                  rough={0.5}
                />
                <Box
                  w={0.34}
                  h={0.13}
                  d={0.03}
                  position={[0, 0.02, 0.03]}
                  color="#A31F30"
                />
                <group rotation={[k * Math.PI, 0, 0]} position={[0, 0, 0.05]}>
                  <Box
                    w={0.96}
                    h={0.78}
                    d={0.03}
                    position={[0, 0.42, 0]}
                    color="#FFF7F2"
                    rough={0.45}
                  />
                </group>
              </group>
            );
          })}
        </Mirror>
        {[0, 1, 2, 3].map((i) => (
          <Solid
            key={i}
            k="q"
            size={0.95}
            depth={0.2}
            position={[
              -1.58 + i * 1.05,
              1.55 + pop(f, at(46.5) + i * 3) * 0.1,
              1.05,
            ]}
            rotation={[0, Math.sin(f / 7 + i) * 0.7, 0]}
            color="#FFD27A"
            side="#A86A18"
            metal={0.5}
            rough={0.25}
          />
        ))}
      </World>
      <Say at={at(46.46)} y={330} size={190} color="#FFEDE8">
        السعر تاعو
      </Say>
      <Say at={at(47.25)} y={1560} size={170} color="#FFB9AE">
        يتبدّل اليوم
      </Say>
    </AbsoluteFill>
  );
};

// 19 - three real colours
const Trio = () => {
  const { f, t } = useClock("cta");
  return (
    <AbsoluteFill>
      <Air top="#F2EFE8" low="#A7BCC2" glow="rgba(255,255,255,1)" />
      <World
        cam={[
          Math.sin(-0.5 + t * 0.42) * 12,
          1.9,
          Math.cos(-0.5 + t * 0.42) * 12,
        ]}
        look={[0, 2, 0]}
        light="#FFFFFF"
        power={2.7}
        fill={0.6}
        fog={["#D5DCDC", 13, 30]}
        env={0.95}
      >
        <Mirror color="#CFD6D6" strength={0.3} size={60}>
          {(["white", "cyan", "grey"] as const).map((tone, i) => {
            const p = ramp(f, at(47.8) - 4 + i * 5, 20, OUT);
            return (
              <Honor
                key={tone}
                tone={tone}
                position={[
                  (i - 1) * 1.5,
                  1.9 + (1 - p) * 5,
                  i === 1 ? 0.6 : -0.35,
                ]}
                rotation={[0, (1 - p) * 2.5 + (1 - i) * 0.22, 0]}
                scale={1.08}
              />
            );
          })}
        </Mirror>
      </World>
      <Say at={at(47.8)} y={230} size={104} color="#1E3A44" face="thin">
        إذا راك
      </Say>
      <Say at={at(48.2)} y={390} size={190} color="#1E3A44">
        مهتم
      </Say>
      <Say at={at(48.96)} y={1680} size={150} color="#1E3A44">
        بهذا التليفون
      </Say>
    </AbsoluteFill>
  );
};
// 20 - leave one word, the price comes back
const Comment = () => {
  const f = useCurrentFrame();
  const from = at(49.95);
  const t = (f - from) / 30;
  const word = "أونر 200 برو";
  const n = Math.floor(
    interpolate(f, [at(50.95), at(51.75)], [0, word.length], clamp),
  );
  const p = ramp(f, from - 4, 16);
  const back = ramp(f, at(52.04) - 2, 14);
  return (
    <AbsoluteFill>
      <Air
        top="#1B424F"
        low="#0B2029"
        glow="rgba(140,205,220,.55)"
        at="50% 46%"
      />
      <World
        cam={[-1.6 + t * 0.9, 1.5, 9.8]}
        look={[0, 1.9, 0]}
        light="#DFF3F8"
        power={2.4}
        fill={0.4}
        env={0.7}
        fog={["#21505F", 11, 24]}
      >
        <Mirror color="#1C4653" strength={0.35}>
          <Honor
            position={[0, 1.95, -1.4]}
            rotation={[0, 0.4 - t * 0.14, 0]}
            scale={1.15}
          />
        </Mirror>
        <Specks n={70} color="#CFEFF6" size={0.045} speed={0.4} />
      </World>
      <AbsoluteFill style={{ perspective: 1600 }}>
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 830,
            width: 900,
            height: 290,
            borderRadius: 70,
            background: "linear-gradient(#FFFFFF, #E4EFF2)",
            boxShadow: "0 60px 90px rgba(0,0,0,.45)",
            transform: `translateY(${(1 - p) * 500 - back * 190}px) rotateX(${mix(40, 5, p)}deg) rotateY(${-7 + t * 4}deg) scale(${1 - back * 0.1})`,
            opacity: p,
          }}
        >
          <div
            dir="rtl"
            style={{
              fontFamily: '"MasterMessiri"',
              fontWeight: 700,
              fontSize: 118,
              lineHeight: "290px",
              textAlign: "center",
              color: "#14333D",
              whiteSpace: "nowrap",
            }}
          >
            {word.slice(0, n)}
            <span
              style={{
                display: "inline-block",
                width: 9,
                height: 120,
                marginInline: 12,
                verticalAlign: "middle",
                borderRadius: 5,
                background: "#3E8FA5",
                opacity: f % 16 < 9 ? 1 : 0,
              }}
            />
          </div>
        </div>
        {back > 0 ? (
          <div
            style={{
              position: "absolute",
              left: 160,
              top: 1120,
              width: 760,
              height: 210,
              borderRadius: 60,
              background: "linear-gradient(#F0D9A8, #D9B36A)",
              boxShadow: "0 50px 80px rgba(0,0,0,.45)",
              transform: `translateY(${(1 - back) * 420}px) rotateX(${mix(50, 5, back)}deg) rotateY(${6 - t * 2}deg)`,
              opacity: back,
            }}
          >
            <div
              dir="rtl"
              style={{
                fontFamily: '"MasterMessiri"',
                fontWeight: 700,
                fontSize: 104,
                lineHeight: "206px",
                textAlign: "center",
                color: "#3A260A",
              }}
            >
              السعر الجديد
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
      <Say at={at(50.06)} y={250} size={120} color="#CDE8EE" face="thin">
        خلّينا
      </Say>
      <Say at={at(50.42)} y={410} size={180} color="#FFFFFF">
        بكلمة
      </Say>
      <Say at={at(52.04)} y={1560} size={180} color="#FFFFFF">
        يوصلك
      </Say>
    </AbsoluteFill>
  );
};

// 21 - three switches to press
const Key: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly hit: number;
  readonly color: string;
  readonly rise: number;
  readonly icon: "plus" | "page" | "share";
}> = ({ x, y, hit, rise, color, icon }) => {
  const f = useCurrentFrame();
  const up = ramp(f, rise, 16, OUT);
  const press = f >= hit ? Math.exp(-(f - hit) / 5) : 0;
  const on = f >= hit ? 1 : 0;
  const ink = "#2A2015";
  const top = 0.5 - press * 0.26;
  return (
    <group position={[x, 0, y]} scale={Math.max(0.001, up)}>
      <mesh castShadow receiveShadow position={[0, 0.1, 0]}>
        <cylinderGeometry args={[1.02, 1.08, 0.2, 72]} />
        <meshStandardMaterial
          color="#3A342B"
          metalness={0.7}
          roughness={0.35}
        />
      </mesh>
      <mesh castShadow receiveShadow position={[0, top / 2 + 0.1, 0]}>
        <cylinderGeometry args={[0.84, 0.86, top, 72]} />
        <meshStandardMaterial
          color={on ? color : "#EFE6D6"}
          roughness={0.35}
          metalness={0.15}
        />
      </mesh>
      <group position={[0, top + 0.13, 0]}>
        {icon === "plus"
          ? [0, 1].map((k) => (
              <Box
                key={k}
                w={k ? 0.16 : 0.8}
                h={0.06}
                d={k ? 0.8 : 0.16}
                position={[0, 0, 0]}
                color={ink}
              />
            ))
          : null}
        {icon === "page" ? (
          <>
            <Box
              w={0.62}
              h={0.06}
              d={0.14}
              position={[0, 0, -0.3]}
              color={ink}
            />
            <Box w={0.62} h={0.06} d={0.14} position={[0, 0, 0]} color={ink} />
            <Box
              w={0.38}
              h={0.06}
              d={0.14}
              position={[0.12, 0, 0.3]}
              color={ink}
            />
          </>
        ) : null}
        {icon === "share" ? (
          <>
            <Box
              w={0.72}
              h={0.06}
              d={0.15}
              position={[-0.08, 0, 0]}
              color={ink}
            />
            <Box
              w={0.46}
              h={0.06}
              d={0.15}
              position={[0.2, 0, -0.14]}
              rotation={[0, -0.79, 0]}
              color={ink}
            />
            <Box
              w={0.46}
              h={0.06}
              d={0.15}
              position={[0.2, 0, 0.14]}
              rotation={[0, 0.79, 0]}
              color={ink}
            />
          </>
        ) : null}
      </group>
    </group>
  );
};
const Outro = () => {
  const { f, t, u } = useClock("outro");
  const k = [at(55.12), at(55.5), at(56.05)];
  const i = f >= k[2] ? 2 : f >= k[1] ? 1 : 0;
  const px = interpolate(
    f,
    [k[0], k[1], k[2], k[2] + 30],
    [-0.3, 0, 0.3, 0],
    clamp,
  );
  return (
    <AbsoluteFill>
      <Air
        top="#F0E4CE"
        low="#A98A5B"
        glow="rgba(255,250,235,1)"
        at="50% 36%"
      />
      <World
        cam={[px + mix(-0.8, 0.5, u), 7.4, 8.2 - t * 0.2]}
        look={[px, 0.2, 0.15]}
        light="#FFF3DC"
        lightFrom={[-5, 7, -2]}
        power={3}
        fill={0.6}
        env={0.7}
        fog={["#DCC9A4", 12, 26]}
      >
        <Ground color="#D8C29A" size={36} />
        <Key
          x={1.25}
          y={-1.5}
          hit={k[0]}
          rise={chapter("outro").from + 1}
          color="#8FC3CF"
          icon="plus"
        />
        <Key
          x={-1.25}
          y={-0.3}
          hit={k[1]}
          rise={chapter("outro").from + 5}
          color="#D9A94F"
          icon="page"
        />
        <Key
          x={1.05}
          y={1.25}
          hit={k[2]}
          rise={chapter("outro").from + 9}
          color="#6DB592"
          icon="share"
        />
        <Person
          position={[-1.7, 0, 2.1]}
          turn={2.3}
          scale={0.95}
          color="#33281A"
          arm={f > at(57.6) ? 2.5 + Math.sin(f / 2.4) * 0.3 : 0}
        />
      </World>
      <Say at={at(54.0)} y={220} size={130} color="#3A2B14" to={at(57.5)}>
        هكا خوتي
      </Say>
      <Say
        at={at(54.58)}
        y={375}
        size={104}
        color="#3A2B14"
        face="thin"
        to={at(57.5)}
      >
        ما تنساوش
      </Say>
      {(["الأبوني", "لاباج", "والبورتاج"] as const).map((w, n) =>
        i === n && f >= k[0] ? (
          <Say
            key={w}
            at={k[n]}
            y={1610}
            size={210}
            color="#3A2B14"
            to={n < 2 ? k[n + 1] : at(56.7)}
          >
            {w}
          </Say>
        ) : null,
      )}
      <Say at={at(56.7)} y={1610} size={190} color="#3A2B14" to={at(57.5)}>
        المكسيم
      </Say>
      <Say at={at(57.6)} y={290} size={170} color="#3A2B14">
        السلام
      </Say>
      <Say at={at(58.0)} y={1610} size={210} color="#3A2B14">
        خاوتي
      </Say>
    </AbsoluteFill>
  );
};

// 22 - the shop, the last monolith
const End = () => {
  const f = useCurrentFrame() - talkFrames;
  const hit = 20;
  const p = ramp(f, hit - 14, 14, IN);
  const on = ramp(f, hit + 4, 26, SOFT);
  const [sx, sy] = shake(f, hit, 0.14);
  return (
    <AbsoluteFill>
      <Air
        top={blend("#3E454C", "#DADEDF", on)}
        low={blend("#14181C", "#8E989E", on)}
        glow={`rgba(255,240,220,${0.25 + on * 0.6})`}
        at="50% 38%"
        reach="62% 34%"
      />
      <Shaft x={200} color="#FFF4E0" width={800} tilt={-16} power={0.6 * on} />
      <World
        cam={[
          mix(-2.2, 0.35, ramp(f, 0, 90, OUT)) + sx,
          1.7 + sy,
          mix(8.6, 11.4, ramp(f, 0, 110, OUT)),
        ]}
        look={[0, 1.95, 0]}
        light="#FFF6E8"
        lightFrom={[-5, 8, 6]}
        power={mix(1, 3, on)}
        fill={mix(0.2, 0.6, on)}
        env={mix(0.35, 0.8, on)}
        fog={[blend("#2B3137", "#BCC3C7", on), 13, 32]}
      >
        <Mirror
          color={blend("#2B3137", "#AEB7BC", on)}
          strength={0.1}
          size={60}
        >
          <group position={[0, mix(8, 0.02, p), 0]}>
            <Solid
              k="logo"
              size={2.55}
              depth={0.22}
              position={[0, 1.55, 0]}
              rotation={[0, mix(-0.35, 0.05, ramp(f, hit, 70, OUT)), 0]}
              color="#D4101F"
              side="#7A0A14"
              metal={0.35}
              rough={0.28}
            />
            <Solid
              k="logo-master"
              size={0.34}
              depth={0.5}
              position={[0, 0.72, 0.1]}
              color="#1A1D20"
              side="#3B4146"
              metal={0.5}
            />
            <Solid
              k="logo-blida"
              size={0.2}
              depth={0.7}
              position={[0, 0.28, 0.1]}
              color="#1A1D20"
              side="#3B4146"
              metal={0.5}
            />
          </group>
        </Mirror>
        {f > 34 ? (
          <Person
            position={[1.85, 0, 1.9]}
            turn={-2.5}
            scale={0.72 * ramp(f, 34, 10)}
            color="#20262A"
          />
        ) : null}
        <Specks n={90} color="#FFF4E0" size={0.045} speed={0.3} opacity={on} />
      </World>
      <Say at={talkFrames + 48} y={1575} size={80} color="#1B2126" face="line">
        الناس ما تعرفناش بالإشهار
      </Say>
      <Say at={talkFrames + 64} y={1725} size={138} color="#B30D1B">
        تعرفنا بالخدمة
      </Say>
    </AbsoluteFill>
  );
};

const list: [string, React.FC, number, Move][] = [
  ["hook", Hook, 0, "cut"],
  ["buy", Buy, chapter("buy").from, "down"],
  ["weak", Weak, chapter("weak").from, "push"],
  ["heat", Heat, chapter("heat").from, "cut"],
  ["dull", Dull, chapter("dull").from, "up"],
  ["reveal", Reveal, chapter("reveal").from, "phone"],
  ["know", Know, chapter("know").from, "push"],
  ["chip", Chip, chapter("chip").from, "down"],
  ["cool", Cool, chapter("cool").from, "phone"],
  ["mercury", Mercury, chapter("mercury").from, "up"],
  ["fall", Fall, chapter("fall").from, "down"],
  ["like", Like, chapter("like").from, "push"],
  ["city", City, chapter("city").from, "up"],
  ["name", Name, chapter("name").from, "phone"],
  ["full", Full, chapter("full").from, "up"],
  ["snuff", Snuff, chapter("snuff").from, "cut"],
  ["lens", LensIn, chapter("lens").from, "phone"],
  ["planet", Planet, at(45.05), "lens"],
  ["price", Price, chapter("price").from, "down"],
  ["cta", Trio, chapter("cta").from, "phone"],
  ["comment", Comment, at(49.95), "push"],
  ["outro", Outro, chapter("outro").from, "down"],
  ["end", End, talkFrames, "push"],
];
export const SHOTS = list.map(([id, Scene, from, enter], i) => ({
  id,
  Scene,
  from: Math.round(from),
  enter,
  leave: list[i + 1]?.[3] ?? ("cut" as Move),
  to: Math.round(list[i + 1]?.[2] ?? 1e6),
}));
