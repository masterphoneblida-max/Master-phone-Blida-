import { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import * as THREE from "three";
import { TITLE } from "../../fonts";
import { useTextTexture, Veil } from "../../hook-engine/kit";
import { rounded } from "../../testimony/kit3d";
import { Air, clamp, IN, mix, OUT, ramp, Say, shake, SOFT } from "../film";
import { monolithHook } from "./trapdoor-spec";
import { at } from "../timeline";
import { Box, Ground, Person, Solid, Specks, type V3, World } from "../world";

const { ground: DEEP, signal: YELLOW, ink: INK } = monolithHook.palette;
/** The latch gives on the first beat change; the floor goes on the word "تهبط". */
export const LATCH = 15;
export const DROP = at(0.84);
export const DIVE = DROP + 7;
export const SMASH = at(1.46);
export const LAND = SMASH + 6;
export const LAMPS = [LAND + 3, LAND + 7, LAND + 11];
export const LIFT = 70;

const hole = (outer: THREE.Shape, w: number, h: number, r: number) => {
  outer.holes.push(new THREE.Path(rounded(w, h, r).getPoints(12)));
  return outer;
};

/** 0.0 - 1.0 s: a phone the size of a square, the buyer standing on its screen. */
const Trap = () => {
  const f = useCurrentFrame();
  const paper = { w: 1024, h: 1010, bg: YELLOW, ink: INK, font: TITLE };
  const top = useTextTexture(
    [
      { text: "شريت", size: 300, y: 265 },
      { text: "تليفون", size: 390, y: 610 },
    ],
    paper,
  );
  const low = useTextTexture(
    [
      { text: "ولّا", size: 260, y: 300 },
      { text: "مشكل؟", size: 400, y: 700 },
    ],
    paper,
  );
  const geo = useMemo(() => {
    const flat = (s: THREE.Shape, depth: number, bevel: number) =>
      new THREE.ExtrudeGeometry(s, {
        depth,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 5,
        curveSegments: 18,
      })
        .rotateX(-Math.PI / 2)
        .translate(0, -depth - bevel, 0);
    return {
      frame: flat(hole(rounded(4.3, 8.26, 0.52), 3.94, 7.9, 0.16), 0.3, 0.05),
      land: flat(hole(rounded(60, 60, 1), 4, 8, 0.3), 0.01, 0),
    };
  }, []);
  // First the latch slips, then the floor opens for good.
  const slip =
    f < LATCH
      ? 0
      : 0.13 * (1 - Math.exp(-(f - LATCH) / 1.6) * Math.cos((f - LATCH) * 1.5));
  const open = slip + 1.62 * ramp(f, DROP, 8, Easing.bezier(0.5, 0, 0.3, 1.25));
  const fall = Math.max(0, f - DROP - 2) / 30;
  const [jx, jy] = shake(f, LATCH, 0.1);
  const [kx, ky] = shake(f, DROP, 0.16);
  const dive = ramp(f, DROP + 1, 9, IN);
  const near = ramp(f, 0, LATCH, SOFT) * 0.5 + ramp(f, LATCH, 12, OUT) * 0.5;
  const wobble =
    f >= LATCH && f < DROP ? Math.sin((f - LATCH) * 1.7) * 0.16 : 0;
  return (
    <AbsoluteFill>
      <Air top={DEEP} low="#031318" />
      <World
        cam={[
          jx + kx,
          mix(mix(9.6, 8.5, near), 1.5, dive) + jy + ky,
          mix(mix(6.3, 5.3, near), 0.9, dive),
        ]}
        look={[0, mix(0, -4, dive), mix(mix(0.28, 0.1, near), 0, dive)]}
        roll={mix(-0.05, 0.02, near)}
        light="#FFF6DC"
        lightFrom={[-4, 9, 3]}
        power={2.1}
        fill={0.75}
        room="#2A4A50"
        env={0.55}
        span={8}
      >
        <mesh receiveShadow geometry={geo.land} position={[0, -0.3, 0]}>
          <meshStandardMaterial color="#0C3A44" roughness={0.9} />
        </mesh>
        <mesh castShadow receiveShadow geometry={geo.frame}>
          <meshStandardMaterial
            color="#101416"
            metalness={0.75}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, -7, 0]}>
          <boxGeometry args={[4, 13.4, 7.96]} />
          <meshStandardMaterial
            color="#0B343D"
            roughness={1}
            side={THREE.BackSide}
          />
        </mesh>
        {([-1, 1] as const).map((s) => (
          <group
            key={s}
            position={[0, 0, s * 3.9]}
            rotation={[-s * open, 0, 0]}
          >
            <Box
              w={3.9}
              h={0.1}
              d={3.88}
              position={[0, -0.06, -s * 1.94]}
              color="#0A0D0E"
            />
            <mesh
              receiveShadow
              position={[0, 0, -s * 1.94]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[3.9, 3.88]} />
              <meshStandardMaterial
                map={s < 0 ? top : low}
                emissiveMap={s < 0 ? top : low}
                emissive="#ffffff"
                emissiveIntensity={0.25}
                toneMapped={false}
                roughness={1}
                envMapIntensity={0}
              />
            </mesh>
          </group>
        ))}
        <Person
          position={[0, -slip * 1.2 - 11 * fall * fall, 0.22]}
          turn={0.35 + wobble}
          lean={wobble * 1.4 + fall * 1.6}
          fling={
            f >= LATCH ? ramp(f, LATCH, 4) * 1.1 + ramp(f, DROP, 4) * 1.2 : 0
          }
          scale={1.35}
          color="#0B1113"
        />
        {f >= LATCH
          ? Array.from({ length: 26 }, (_, i) => {
              const r = (k: string) => random(`t${k}${i}`);
              const k = (f - LATCH) / 30;
              const s = 0.03 + r("s") * 0.07;
              return (
                <Box
                  key={i}
                  w={s}
                  h={s}
                  d={s}
                  position={[
                    (r("x") - 0.5) * 3.8,
                    (0.6 + r("u") * 2.2) * k - 5 * k * k + 0.03,
                    (r("z") - 0.5) * (0.3 + k * 3),
                  ]}
                  rotation={[k * 8 * r("a"), i, k * 5]}
                  color={i % 3 ? YELLOW : "#0B1113"}
                  glow={i % 3 ? 0.4 : 0}
                />
              );
            })
          : null}
      </World>
    </AbsoluteFill>
  );
};

/** 1.0 - 3.0 s: morale and buyer land in front of three things nobody uncovered. */
const Hidden = () => {
  const f = useCurrentFrame();
  const drop = (from: number, to: number, high: number) =>
    mix(
      high,
      0,
      interpolate(f, [from, to], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.poly(1.7)),
      }),
    );
  const word = drop(DIVE - 7, SMASH, 15);
  const man = drop(DIVE - 4, LAND, 14.5);
  const down = ramp(f, SMASH - 9, 20, SOFT);
  const push = ramp(f, LIFT - 8, 24, IN);
  const [sx, sy] = shake(f, SMASH, 0.16);
  const [lx, ly] = shake(f, LAND, 0.08);
  const lift = ramp(f, LIFT, 18, Easing.in(Easing.quad));
  const on = LAMPS.map((l) => (f < l ? 0 : f === l + 2 ? 0.45 : 1));
  const window = useMemo(
    () =>
      new THREE.ShapeGeometry(rounded(3.6, 7.4, 0.5), 14).rotateX(Math.PI / 2),
    [],
  );
  const shaft = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 128;
    const g = c.getContext("2d")!;
    const l = g.createLinearGradient(0, 0, 0, 128);
    l.addColorStop(0, "#fff");
    l.addColorStop(1, "#000");
    g.fillStyle = l;
    g.fillRect(0, 0, 4, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const veils: {
    p: V3;
    w: number;
    d: number;
    h: number;
    square: number;
    folds: number;
  }[] = [
    { p: [-1.72, 0, -0.5], w: 0.62, d: 0.62, h: 3.5, square: 3, folds: 9 },
    { p: [0, 0, 0], w: 1.25, d: 0.3, h: 2.75, square: 7, folds: 12 },
    { p: [1.72, 0, -0.3], w: 1.0, d: 1.0, h: 1.95, square: 2, folds: 10 },
  ];
  return (
    <AbsoluteFill>
      <Air
        top="#0B3038"
        low="#020D11"
        glow="rgba(255,207,20,.16)"
        at="50% 20%"
      />
      <World
        cam={[
          sx + lx + mix(0.7, 0, down),
          mix(1.1, 2.3, down) + sy + ly,
          mix(
            mix(8.6, 11.8, down) - ramp(f, LAND, 32, Easing.linear) * 1.1,
            9.6,
            push,
          ),
        ]}
        look={[0, mix(word + 1.9, 2.05, down), 0]}
        roll={mix(0.12, 0, down)}
        light="#FFE9A6"
        lightFrom={[1, 13, 5]}
        power={1.5 + on.reduce<number>((a, b) => a + b, 0) * 0.75}
        fill={0.16}
        room="#0E2E35"
        env={0.3}
        fog={["#06222A", 9, 30]}
      >
        {Array.from({ length: 6 }, (_, i) =>
          [-1, 1].map((s) => (
            <Box
              key={`${i}${s}`}
              w={0.8}
              h={18}
              d={0.8}
              position={[s * 3.5, 8, -i * 2.3 + 1]}
              color="#114350"
              rough={0.9}
            />
          )),
        )}
        <Ground color="#14505C" size={34} />
        <mesh renderOrder={2} geometry={window} position={[0, 15.5, -1]}>
          <meshBasicMaterial
            color="#FFE477"
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
            fog={false}
          />
        </mesh>
        <mesh position={[0, 7.7, -1]} rotation={[0, Math.PI / 4, 0]}>
          <cylinderGeometry args={[2.4, 3.4, 15.4, 4, 1, true]} />
          <meshBasicMaterial
            map={shaft}
            color={YELLOW}
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
            fog={false}
          />
        </mesh>
        {f < SMASH ? (
          <Solid
            k="moral"
            size={1.02}
            depth={0.45}
            position={[0, word, 1.2]}
            rotation={[
              0.75 - (f - DIVE) * 0.045,
              mix(0.3, -0.12, ramp(f, DIVE, 14, Easing.linear)),
              0.1 - (f - DIVE) * 0.008,
            ]}
            color="#FFFDF4"
            side="#7A5200"
            glow={0.8}
            rough={0.5}
          />
        ) : (
          Array.from({ length: 46 }, (_, i) => {
            const r = (k: string) => random(`m${k}${i}`);
            const k = (f - SMASH) / 30;
            const a = r("a") * Math.PI * 2;
            const s = 0.06 + r("s") * 0.2;
            const fade = 1 - ramp(f, SMASH + 12, 12);
            return fade > 0 ? (
              <Box
                key={i}
                w={s * fade}
                h={s * 0.8 * fade}
                d={s * fade}
                position={[
                  (r("x") - 0.5) * 3.4 + Math.cos(a) * 3 * k,
                  Math.max(s / 3, r("y") + (2 + r("u") * 5) * k - 8 * k * k),
                  1.2 + Math.sin(a) * 3.2 * k,
                ]}
                rotation={[k * 9 * r("b"), i, k * 7]}
                color={i % 3 ? "#FFFDF4" : "#D9A800"}
                glow={0.2}
              />
            ) : null;
          })
        )}
        <Person
          position={[0, man, 3]}
          turn={Math.PI}
          lean={f < LAND ? 0.5 - (f - DIVE) * 0.03 : 0}
          fling={2.1 * (1 - ramp(f, LAND, 6))}
          scale={1}
          squash={f < LAND ? 1 : 1 - 0.34 * Math.exp(-(f - LAND) / 3)}
          color="#071014"
        />
        {veils.map(({ p, ...v }, i) =>
          on[i] > 0 ? (
            <group key={i} position={[p[0], i === 1 ? lift * 1.5 : 0, p[2]]}>
              <Veil
                {...v}
                seed={i * 2.1 + (i === 1 ? lift * 2.5 : 0)}
                color={YELLOW}
              />
            </group>
          ) : null,
        )}
        {lift > 0 ? (
          <pointLight
            position={[0, 0.25, 0.5]}
            color="#FFF1C2"
            intensity={26 * lift}
            distance={7}
          />
        ) : null}
        <Specks
          n={90}
          color="#FFE9A6"
          size={0.045}
          speed={0.5}
          area={[6, 7, 6]}
          opacity={0.6}
        />
      </World>
      {lift > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 980,
            width: 800,
            height: 560,
            background:
              "radial-gradient(ellipse 50% 50%, rgba(255,246,210,.95), transparent)",
            opacity: lift * 0.8,
          }}
        />
      ) : null}
      <Say at={LAMPS[0]} y={300} size={178} color="#FFFDF4">
        فيه 3 حوايج
      </Say>
      <Say at={LAMPS[1] + 1} y={500} size={200} color={YELLOW}>
        مخبّيين
      </Say>
    </AbsoluteFill>
  );
};

export const Hook = () => {
  const f = useCurrentFrame();
  return f < DIVE ? <Trap /> : <Hidden />;
};
