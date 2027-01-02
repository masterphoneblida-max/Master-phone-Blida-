import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { TITLE } from "../../fonts";
import { Customer, Smile } from "../../hook-engine/psycho-kit";
import { Air, IN, mix, OUT, pop, ramp, Say, shake, SOFT } from "../film";
import { at } from "../timeline";
import { Box, Slab, Specks, type V3, World } from "../world";
import { smileHook } from "./smile-spec";

const { before: JOY, after: DOUBT } = smileHook.moods;
const INK = smileHook.palette.ink;
/** One end is already loose on frame 0. */
export const LOOSE = 12;
export const POV = 21;
/** The smile hits the glass on the word "تهبط". */
export const CLANG = at(0.84) + 1;
export const BACK = 45;
/** It is back on the face, upside down, just after "الزبون". */
export const DOCK = at(1.46) + 10;
export const TURN = 74;

const tone = (a: string, b: string, t: number) =>
  `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))).getHexString()}`;

/** The wall of the shop: phones on shelves that are lit or not. */
const Shelves: React.FC<{
  readonly wall: string;
  readonly lit: (i: number) => number;
  readonly glow: string;
  readonly rows?: number;
}> = ({ wall, lit, glow, rows = 5 }) => (
  <group position={[0, 0, -3.4]}>
    {Array.from({ length: rows }, (_, row) => (
      <group key={row} position={[0, -0.4 + row * 1.35, 0]}>
        <Box
          w={9}
          h={0.06}
          d={0.7}
          position={[0, 0, 0]}
          color={wall}
          rough={0.8}
        />
        {Array.from({ length: 9 }, (_, i) => (
          <Box
            key={i}
            w={0.44}
            h={0.92}
            d={0.05}
            position={[(i - 4) * 0.82, 0.5, 0.05]}
            rotation={[-0.1, 0, 0]}
            color={tone(wall, glow, 0.25 + 0.5 * lit(row * 9 + i))}
            glow={0.5 * lit(row * 9 + i)}
          />
        ))}
      </group>
    ))}
  </group>
);

/** 0.0 - 0.7 s: all joy, and already coming loose. */
const Loose = () => {
  const f = useCurrentFrame();
  const swing = ramp(f, 3, LOOSE - 3, IN);
  const k = Math.max(0, f - LOOSE) / 30;
  const drain = ramp(f, LOOSE, 9, Easing.linear);
  // Vertigo: the camera comes closer while the lens gets wider.
  const v = ramp(f, 0, POV, SOFT);
  const fov = mix(30, 52, v);
  const dist = 1.79 / Math.tan((fov * Math.PI) / 360);
  const air = tone(JOY, DOUBT, drain * 0.55);
  const jolt = f < LOOSE ? Math.sin(f * 2.3) * 0.02 : 0;
  // The word does what it says.
  const slip = ramp(f, LOOSE - 1, 11, Easing.in(Easing.quad));
  const word = (
    text: string,
    y: number,
    size: number,
    style: React.CSSProperties = {},
  ) => (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        left: 0,
        width: 1080,
        top: y,
        height: size * 1.5,
        lineHeight: `${size * 1.5}px`,
        textAlign: "center",
        whiteSpace: "nowrap",
        fontFamily: TITLE,
        fontWeight: 700,
        fontSize: size,
        color: INK,
        ...style,
      }}
    >
      {text}
    </div>
  );
  return (
    <AbsoluteFill>
      <Air
        top={air}
        low={tone("#E8640A", "#0E1A28", drain * 0.6)}
        glow={`rgba(255,214,120,${0.75 * (1 - drain)})`}
        at="50% 46%"
        reach="75% 45%"
      />
      <World
        cam={[0.12, 2.28, dist + 0.5]}
        look={[0, 2.5, 0.5]}
        fov={fov}
        roll={mix(0, -0.035, v)}
        light="#FFF1DA"
        lightFrom={[-4, 5, 6]}
        power={2.6}
        fill={0.5}
        room="#7A3A10"
        env={0.9}
      >
        <Shelves
          wall={tone("#F47A18", "#33475C", drain * 0.6)}
          glow="#FFC35A"
          rows={2}
          lit={() => 0.35 * (1 - drain)}
        />
        <Customer
          color="#0C0B0D"
          tilt={-0.05 * swing}
          bow={0.1 * drain}
          phone="#F0D9B8"
          lid={f >= LOOSE + 3 && f < LOOSE + 6 ? 1 : 0}
          gaze={-0.6 * ramp(f, LOOSE, 5)}
          face={
            <group position={[-0.34, 0.07, 0]}>
              <group
                position={[k * 0.25, -11 * k * k, k * 0.9]}
                rotation={[k * 2, 0, -0.2 - swing * 0.85 - k * 3.4 + jolt]}
              >
                <Smile position={[0.34, -0.03, 0]} scale={0.74} glow={0.45} />
              </group>
            </group>
          }
        />
      </World>
      {word("علاش", 66, 175)}
      {word("طاحت", 226, 250, {
        transformOrigin: "62% 60%",
        transform: `translateY(${slip * slip * 1750}px) rotate(${-4 - swing * 4 - slip * 38}deg)`,
      })}
      {word("الضحكة؟", 498, 215)}
    </AbsoluteFill>
  );
};

/** 0.7 - 1.5 s: the customer's own eyes. The smile drops on the shop glass and the lights go. */
const Glass = () => {
  const f = useCurrentFrame();
  const hit = f >= CLANG;
  const k = (f - CLANG) / 30;
  const cold = ramp(f, CLANG, 14, OUT);
  const [sx, sy] = shake(f, CLANG, 0.05);
  const spot: V3 = [0.02, 0, 0.5];
  // Down in five frames, then back up towards the eyes that lost it.
  const up = ramp(
    f,
    CLANG + 1,
    BACK - CLANG - 1,
    Easing.bezier(0.3, 0.5, 0.75, 0.6),
  );
  const y = hit
    ? 0.1 + up * 2.55
    : mix(2.5, 0.1, ramp(f, POV - 1, CLANG - POV + 1, IN));
  const z = spot[2] + (hit ? up * 0.2 : 0);
  return (
    <AbsoluteFill>
      <Air
        top={tone("#C9600F", DOUBT, cold)}
        low={tone("#8A3A05", "#070E17", cold)}
      />
      <World
        cam={[sx, 3.25, 1.15 + sy]}
        look={[sx * 0.5, 0, mix(-0.1, 0.05, ramp(f, POV, 20, SOFT))]}
        fov={54}
        roll={mix(0.03, -0.04, ramp(f, POV, 24, SOFT))}
        light={tone("#FFE3B8", "#BFDCF5", cold)}
        lightFrom={[-2, 7, 1]}
        power={mix(2.6, 1.5, cold)}
        fill={mix(0.55, 0.28, cold)}
        room={tone("#7A4418", "#24384C", cold)}
        env={0.8}
        span={4}
      >
        {/* the phones on sale, under the glass */}
        {Array.from({ length: 35 }, (_, i) => {
          const x = ((i % 5) - 2) * 0.78;
          const pz = (Math.floor(i / 5) - 3.6) * 1.0;
          const d = Math.hypot(x - spot[0], pz - spot[2]);
          const on = 1 - ramp(f, CLANG + 1 + d * 4, 3, Easing.linear);
          return (
            <group
              key={i}
              position={[x, -0.55, pz]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <Box
                w={0.58}
                h={0.88}
                d={0.05}
                position={[0, 0, 0]}
                color="#0D0F12"
                metal={0.5}
              />
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[0.52, 0.82]} />
                <meshBasicMaterial
                  color={tone("#13202D", i % 3 ? "#FFB64D" : "#FFDFA6", on)}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}
        <mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 14]} />
          <meshStandardMaterial
            color={tone("#C9660F", "#15283A", cold)}
            roughness={0.9}
          />
        </mesh>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 14]} />
          <meshStandardMaterial
            color={tone("#FFD9A0", "#7FA6C4", cold)}
            transparent
            opacity={0.2}
            roughness={0.06}
            metalness={0.3}
            depthWrite={false}
          />
        </mesh>
        {/* cracks run from the point of impact */}
        {hit
          ? Array.from({ length: 13 }, (_, i) => {
              const r = (s: string) => random(`c${s}${i}`);
              const a = (i / 13) * Math.PI * 2 + r("a") * 0.35;
              const len = (0.55 + r("l") * 1.3) * ramp(f, CLANG, 4);
              const bend = (r("b") - 0.5) * 0.9;
              const mid: V3 = [
                spot[0] + Math.cos(a) * len * 0.5,
                0.006,
                spot[2] + Math.sin(a) * len * 0.5,
              ];
              const far: V3 = [
                mid[0] * 2 - spot[0] + Math.cos(a + bend) * len * 0.3,
                0.006,
                mid[2] * 2 - spot[2] + Math.sin(a + bend) * len * 0.3,
              ];
              return (
                <group key={i}>
                  <Box
                    w={len}
                    h={0.004}
                    d={0.016}
                    position={mid}
                    rotation={[0, -a, 0]}
                    color="#F4FBFF"
                    glow={0.9}
                  />
                  <Box
                    w={len * 0.6}
                    h={0.004}
                    d={0.009}
                    position={far}
                    rotation={[0, -(a + bend), 0]}
                    color="#F4FBFF"
                    glow={0.8}
                  />
                </group>
              );
            })
          : null}
        {hit
          ? Array.from({ length: 30 }, (_, i) => {
              const r = (s: string) => random(`g${s}${i}`);
              const a = r("a") * Math.PI * 2;
              const s = 0.015 + r("s") * 0.045;
              return (
                <Box
                  key={i}
                  w={s}
                  h={s * 0.3}
                  d={s * 1.4}
                  position={[
                    spot[0] + Math.cos(a) * (0.5 + r("v") * 2) * k,
                    Math.max(0.01, (1 + r("u") * 3.2) * k - 5.5 * k * k),
                    spot[2] + Math.sin(a) * (0.5 + r("v") * 2) * k,
                  ]}
                  rotation={[k * 9 * r("x"), i, k * 8]}
                  color="#E8F6FF"
                  glow={0.5}
                />
              );
            })
          : null}
        {/* your hands, your phone: the screen is a dark mirror */}
        <group position={[0, 1.1, -0.72]} rotation={[-1.12, 0, 0]}>
          <Slab scale={0.62} color="#0B0D10" />
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[0.88, 1.94]} />
            <meshStandardMaterial
              color={tone("#3B2413", "#101C29", cold)}
              roughness={0.08}
              metalness={0.6}
            />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              {[0, 1, 2, 3].map((i) => (
                <mesh
                  key={i}
                  castShadow
                  position={[s * 0.54, 0.12 - i * 0.19, -0.03]}
                  rotation={[0, 0, Math.PI / 2 - s * 0.12]}
                >
                  <capsuleGeometry args={[0.085, 0.14, 6, 14]} />
                  <meshStandardMaterial color="#121015" roughness={0.5} />
                </mesh>
              ))}
              <mesh
                castShadow
                position={[s * 0.47, -0.42, 0.1]}
                rotation={[0, 0, s * 0.45]}
              >
                <capsuleGeometry args={[0.1, 0.34, 8, 16]} />
                <meshStandardMaterial color="#17151A" roughness={0.5} />
              </mesh>
              <mesh
                castShadow
                position={[s * 1.02, -1.0, 0.02]}
                rotation={[0, 0, s * 0.72]}
              >
                <capsuleGeometry args={[0.2, 1.3, 10, 20]} />
                <meshStandardMaterial color="#121015" roughness={0.5} />
              </mesh>
            </group>
          ))}
        </group>
        <Smile
          position={[spot[0], y, z]}
          rotation={[
            -Math.PI / 2 +
              (hit ? up * 0.25 : -0.9 * (1 - ramp(f, POV, CLANG - POV))),
            0,
            hit
              ? Math.PI * ramp(f, CLANG, BACK - CLANG, SOFT)
              : 0.5 - (f - POV) * 0.1,
          ]}
          scale={0.95}
          wrap={0.25}
          glow={0.35}
        />
      </World>
      {hit ? (
        <AbsoluteFill
          style={{
            background: "#FFF6E6",
            opacity: 0.4 * Math.exp(-(f - CLANG) / 1.6),
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** 1.5 - 3.0 s: it comes back the wrong way up. What did they see? */
const Frown = () => {
  const f = useCurrentFrame();
  const fly = ramp(f, BACK, DOCK - BACK, Easing.bezier(0.25, 0.6, 0.5, 1));
  const set =
    f < DOCK ? 0 : 1 - Math.exp(-(f - DOCK) / 3) * Math.cos((f - DOCK) * 1.1);
  const bow = 0.3 * ramp(f, DOCK, 16, SOFT);
  const dive = ramp(f, TURN - 9, 17, Easing.inOut(Easing.quad));
  const turn =
    Math.PI * 0.5 * ramp(f, TURN - 3, 9, IN) +
    Math.PI * 0.4 * ramp(f, TURN + 6, 8, OUT);
  const beat = 0.75 + 0.25 * Math.sin(f * 0.9) + (f % 11 === 0 ? 0.25 : 0);
  const shine = ramp(f, DOCK - 4, 12) * beat;
  return (
    <AbsoluteFill>
      <Air
        top="#1D3850"
        low="#060C14"
        glow="rgba(120,170,205,.5)"
        at="50% 45%"
        reach="70% 40%"
      />
      <World
        cam={[
          mix(mix(-0.5, 0.15, ramp(f, BACK, 30, SOFT)), 0.12, dive),
          mix(2.15, 1.05, dive),
          mix(mix(5.4, 6.0, ramp(f, BACK, 22, OUT)), 3.1, dive),
        ]}
        look={[0, mix(2.28, 0.96, dive), mix(0.4, 0.95, dive)]}
        fov={38}
        roll={mix(-0.07, 0.02, ramp(f, BACK, 26, SOFT))}
        light="#BFDFF7"
        lightFrom={[5, 5, -3.5]}
        power={4.5}
        fill={0.35}
        room="#2C4761"
        env={0.7}
        fog={["#0D1C2B", 6, 16]}
      >
        <Shelves
          wall="#1D3347"
          glow="#A9D4F2"
          lit={(i) =>
            random(`l${i}`) > 0.86
              ? 0.5 * (Math.sin(f * 1.7 + i) > -0.3 ? 1 : 0)
              : 0
          }
        />
        <Box
          w={9}
          h={0.16}
          d={2.2}
          position={[0, -0.28, 1.3]}
          color="#1A3044"
          metal={0.4}
          rough={0.2}
        />
        {/* the light of a screen we are not shown */}
        <pointLight
          position={[0, 1.6, 0.95]}
          color="#DDF2FF"
          intensity={9 * shine}
          distance={4}
          decay={2}
        />
        <Customer
          color="#1A2029"
          bow={bow}
          tilt={0.06 * ramp(f, DOCK, 14, SOFT)}
          phone="#7F97AC"
          eyes="#EAF4FB"
          gaze={ramp(f, BACK, 14, SOFT)}
          lid={0.3 * ramp(f, DOCK, 8)}
          turn={turn}
          face={
            f >= DOCK ? (
              <Smile
                position={[0, -0.02, 0.0]}
                rotation={[0, 0, Math.PI + 0.25 * (1 - set)]}
                scale={0.72 * mix(1.18, 1, Math.min(1, pop(f, DOCK, 9)))}
                color="#EAF4FB"
                glow={0.5}
              />
            ) : null
          }
        />
        {f < DOCK ? (
          <Smile
            position={[
              mix(0.25, 0, fly),
              mix(0.2, 2.0, fly) + Math.sin(fly * Math.PI) * 0.45,
              mix(3.3, 0.5, fly),
            ]}
            rotation={[mix(-1.1, 0, fly), 0, Math.PI * (1 + 2 * (1 - fly))]}
            scale={mix(0.9, 0.72, fly)}
            color="#F4F6F4"
            glow={0.5}
          />
        ) : null}
        <Specks
          n={70}
          color="#CFE8FA"
          size={0.03}
          speed={-0.25}
          area={[5, 5, 5]}
          opacity={0.5}
        />
      </World>
      <Say at={DOCK - 2} y={235} size={190} to={TURN} color="#F2FAFF">
        واش شاف
      </Say>
      <Say at={DOCK + 1} y={465} size={230} to={TURN} color={JOY}>
        فيه؟
      </Say>
    </AbsoluteFill>
  );
};

export const Hook = () => {
  const f = useCurrentFrame();
  return f < POV ? <Loose /> : f < BACK ? <Glass /> : <Frown />;
};
