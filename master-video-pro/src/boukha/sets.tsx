import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import {
  Ball,
  Box,
  Hand,
  makeWord,
  Mat,
  Plate,
  Rod,
  roundRect,
  useImage,
  usePaint,
  type Look,
  type Outlines,
} from "../cinema360/props";
import { ease, lerp, spring, type V3 } from "../cinema360/rig";
import {
  B,
  C,
  D,
  E,
  EYE,
  F,
  INTO_LENS,
  ONTO_CHIP,
  OUT_OF_LENS,
  SHELF,
  TICK,
} from "./camera";
import { Ace, type Tone } from "./phone";
import shapes from "./shapes.json";
import { car, progress, ROAD } from "./road";
import { at, TOTAL } from "./timeline";

const Word = makeWord(shapes as unknown as Outlines);

const INK: Look = {
  color: "#0E2A5E",
  side: "#081A3E",
  rough: 0.42,
  coat: 0.25,
};
const CHALK: Look = { color: "#FFFFFF", side: "#CBD8E6", rough: 0.55 };
const COPPER: Look = {
  color: "#C4551C",
  side: "#8E3E14",
  metal: 0.35,
  rough: 0.3,
};
const GOLD: Look = {
  color: "#D9B26A",
  side: "#A67A33",
  metal: 0.85,
  rough: 0.24,
};
const EMERALD: Look = {
  color: "#0F8A62",
  side: "#08573D",
  rough: 0.25,
  coat: 0.8,
};
const TITAN: Look = {
  color: "#AEB6C0",
  side: "#7E8894",
  metal: 0.75,
  rough: 0.3,
};
const HAND: Look = { color: "#0B7A56", rough: 0.42, coat: 0.25 };
const CUFF: Look = { ...GOLD };

/** Euler angles that point the fingers and the palm of the hand where we want them. */
const orient = (fingers: V3, palm: V3): V3 => {
  const y = new THREE.Vector3(...fingers).normalize();
  const z = new THREE.Vector3(...palm);
  z.addScaledVector(y, -z.dot(y)).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  const e = new THREE.Euler().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(x, y, z),
  );
  return [e.x, e.y, e.z];
};

/** Drops from above, hits the floor, rocks, stays. */
const Fall: React.FC<{
  readonly t: number;
  readonly from?: number;
  readonly children: React.ReactNode;
}> = ({ t, from = 6, children }) => {
  const f = useCurrentFrame();
  if (f < t - 5) return null;
  const y = f < t ? from * ((t - f) / 5) ** 2 : 0;
  const k = f < t ? 0 : Math.exp(-(f - t) / 5) * Math.sin((f - t) * 0.9);
  return (
    <group
      position={[0, y, 0]}
      rotation={[k * 0.07, 0, 0]}
      scale={[1 + k * 0.04, 1 - k * 0.1, 1]}
    >
      {children}
    </group>
  );
};
/** Grows out of the floor with a little too much energy. */
const Pop: React.FC<{
  readonly t: number;
  readonly position?: V3;
  readonly speed?: number;
  readonly children: React.ReactNode;
}> = ({ t, position, speed = 1.2, children }) => {
  const f = useCurrentFrame();
  const s = spring(f, t, speed);
  return s <= 0.01 ? null : (
    <group position={position} scale={s} rotation={[(1 - s) * 0.5, 0, 0]}>
      {children}
    </group>
  );
};

const STEAM = Array.from({ length: 26 }, (_, i) => {
  const r = (k: number) => {
    const v = Math.sin((i + 1) * 91.7 * k) * 43758.5453;
    return v - Math.floor(v);
  };
  return [r(1), r(2.3), r(3.7), r(5.1)] as const;
});
/** Soft clouds that rise and dissolve. */
const Steam: React.FC<{
  readonly from: number;
  readonly position: V3;
  readonly n?: number;
  readonly spread?: number;
  readonly size?: number;
  readonly speed?: number;
  readonly color?: string;
  readonly dir?: V3;
}> = ({
  from,
  position,
  n = 14,
  spread = 0.5,
  size = 0.35,
  speed = 1,
  color = "#ffffff",
  dir = [0, 1, 0],
}) => {
  const f = useCurrentFrame();
  const puff = usePaint(
    128,
    128,
    (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 62);
      r.addColorStop(0, "rgba(255,255,255,.75)");
      r.addColorStop(0.45, "rgba(255,255,255,.34)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    },
    "puff",
  );
  if (f < from) return null;
  return (
    <group position={position}>
      {STEAM.slice(0, n).map(([a, b, c, d], i) => {
        const t = ((((f - from) * speed) / 30) * (0.5 + b * 0.5) - a * 0.8) % 1;
        if (t <= 0) return null;
        const far = t * (1.4 + c);
        return (
          <sprite
            key={i}
            position={[
              (c - 0.5) * spread * (1 + t * 1.5) + dir[0] * far,
              dir[1] * far + Math.sin(f / 9 + d * 6) * 0.05,
              (d - 0.5) * spread * (1 + t) + dir[2] * far,
            ]}
            scale={size * (0.5 + 2.6 * t)}
          >
            <spriteMaterial
              map={puff}
              color={color}
              transparent
              depthWrite={false}
              opacity={Math.sin(Math.PI * Math.min(1, t)) * 0.8}
              rotation={d * 6 + f / 60}
            />
          </sprite>
        );
      })}
    </group>
  );
};

/** Far pill-shaped gates, the outline of this phone's camera: depth and identity. */
const Gates: React.FC<{
  readonly x?: number;
  readonly from: number;
  readonly n: number;
  readonly step?: number;
  readonly color?: string;
}> = ({ x = 0, from, n, step = 7, color = "#FFFFFF" }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const h = 6 + ((i * 5) % 4) * 1.3;
      return (
        <Plate
          key={i}
          w={h * 0.4}
          h={h}
          r={h * 0.2}
          d={0.5}
          frame={h * 0.05}
          bevel={0.05}
          position={[
            x + side * (4.4 + ((i * 3) % 4) * 0.9),
            h / 2 - 0.3,
            from - i * step,
          ]}
          rotation={[0, -side * 0.35, 0]}
          color={color}
          rough={0.7}
        />
      );
    })}
  </>
);

/* 1. The chase ------------------------------------------------------------ */

const RUN: [number, number][] = [
  [0, 0],
  [4, 0.06],
  [14, -3.1],
  [26, -5.2],
  [46, -9.2],
  [74, -13.2],
  [104, -19.5],
  [140, -27],
  [INTO_LENS, -27],
];
const along = (f: number) => {
  let i = 0;
  while (i + 2 < RUN.length && f >= RUN[i + 1][0]) i++;
  const [[a, x], [b, y]] = [RUN[i], RUN[i + 1]];
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return lerp(x, y, i === 1 ? 1 - (1 - t) ** 2.4 : t * t * (3 - 2 * t));
};
export const Chase: React.FC = () => {
  const f = useCurrentFrame();
  const z = along(f);
  const pace = along(f) - along(f + 1);
  const still = ease(f, 132, 146);
  const sway = (1 - still) * Math.sin(f / 7) * ease(f, 6, 14);
  const x = -(1 - still) * ease(f, 2, 12) * Math.sin(f / 15 + 0.5) * 0.5;
  // the hand: reaches, closes on nothing, hangs there, is left behind
  const reach = ease(f, -8, 9);
  const miss = ease(f, 13, 25);
  const box = (i: number, side: number) => {
    const zi = -12.6 - i * 1.9;
    const t = at(4.2) + 2 + i * 2.6 + (side > 0 ? 2 : 0);
    const u = Math.max(0, f - t) / 9;
    const fall =
      f < t
        ? 0
        : Math.min(1.36, 1.36 * u * u) +
          (u > 1 ? Math.exp(-(u - 1) * 4) * Math.sin((u - 1) * 14) * 0.05 : 0);
    return (
      <group
        key={`${i}${side}`}
        position={[side * (1.62 + (i % 2) * 0.12), 0, zi]}
        rotation={[0, -side * 0.42, 0]}
      >
        <group position={[0, 0, -0.2]} rotation={[-fall, 0, 0]}>
          <Plate
            w={1.15}
            h={2.25}
            r={0.05}
            d={0.4}
            bevel={0.02}
            position={[0, 1.125, 0.2]}
            color={i % 3 === 1 ? "#9AA3AE" : "#C6CCD3"}
            rough={0.6}
          />
          <Word
            k="q"
            size={0.95}
            depth={0.05}
            position={[0, 0.8, 0.43]}
            color="#6E7986"
            rough={0.5}
          />
        </group>
      </group>
    );
  };
  return (
    <>
      <Gates from={-6} n={8} step={5.5} />
      <Word
        k="hook1"
        size={0.3}
        depth={0.2}
        position={[0, 2.86, -0.55]}
        {...INK}
      />
      <Word
        k="hook2"
        size={0.36}
        depth={0.2}
        position={[0, 2.36, -0.55]}
        {...EMERALD}
      />
      <Ace
        position={[x, 1.06 + Math.abs(sway) * 0.03, z]}
        rotation={[
          -Math.min(0.5, pace * 1.1),
          sway * 0.35 + (1 - still) * ease(f, 4, 16) * 0.25 * Math.cos(f / 15),
          -sway * 0.06,
        ]}
      />
      {f < 60 ? (
        <Hand
          grip={
            f < 6 ? 0.18 : f < 12 ? 0.18 + (f - 6) * 0.135 : 1 - 0.45 * miss
          }
          cuff={CUFF}
          {...HAND}
          position={[
            lerp(1.35, 0.72, reach) + miss * 1.5,
            0.98 - miss * 0.35 + 0.05 * Math.sin(f / 4) * miss,
            lerp(2.2, 0.95, reach) - 0.25 * ease(f, 6, 12) + miss * 0.5,
          ]}
          rotation={orient([-0.34, 0.14, -1], [-1, 0.1, 0.25])}
          scale={[-1, 1, 1]}
        />
      ) : null}
      <group position={[0, 0, -3.4]}>
        <Fall t={at(0.92)}>
          <Word k="nosell" size={0.52} depth={0.34} {...INK} />
        </Fall>
      </group>
      <Pop t={at(1.44)} position={[0, 0, -8.2]}>
        <Word
          k="until"
          size={0.5}
          depth={0.34}
          color="#2F62D0"
          side="#1B3E8F"
          rough={0.3}
          coat={0.5}
        />
      </Pop>
      {[0, 1, 2, 3, 4, 5].flatMap((i) => [box(i, -1), box(i, 1)])}
      <group position={[0, 0, -17]}>
        <Fall t={at(3.6)}>
          <Word k="noexplain" size={0.68} depth={0.34} {...INK} />
        </Fall>
      </group>
      <group position={[0, 0, -22]}>
        <Fall t={at(4.2)}>
          <Word k="wronged" size={0.78} depth={0.36} {...COPPER} />
        </Fall>
      </group>
      <Pop t={at(6.3)} position={[0.15, 1.72, -26.84]} speed={1.5}>
        <Word k="camera" size={0.15} depth={0.06} {...INK} />
      </Pop>
    </>
  );
};

/* 2. Inside the lens ------------------------------------------------------ */

export const Tunnel: React.FC = () => {
  const f = useCurrentFrame();
  const iris = ease(f, at(8.1), OUT_OF_LENS + 2);
  return (
    <group position={[B, 0, 0]}>
      <pointLight
        position={[0.6, 1.2, -4]}
        intensity={9}
        distance={12}
        color="#BFD6FF"
      />
      <pointLight
        position={[-0.8, -0.6, -13]}
        intensity={12}
        distance={14}
        color="#8FB4FF"
      />
      <pointLight
        position={[0, 0, -27]}
        intensity={60 * iris + 2}
        distance={22}
        color="#FFB877"
      />
      {Array.from({ length: 17 }, (_, i) => {
        const z = 1 - i * 1.55;
        const r = 2.1 + 0.35 * Math.sin(i * 2.1);
        const shine = i % 3 === 0;
        return (
          <group
            key={i}
            position={[0, 0, z]}
            rotation={[0, 0, f * 0.012 * (i % 2 ? 1 : -1) + i]}
          >
            <mesh>
              <torusGeometry args={[r, shine ? 0.07 : 0.16, 14, 72]} />
              <Mat
                color={shine ? "#D7E4FA" : "#284B8C"}
                metal={0.85}
                rough={shine ? 0.15 : 0.35}
                glow={shine ? 0.12 : 0.02}
              />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <mesh key={k} rotation={[0, 0, (k * Math.PI) / 3]}>
                <ringGeometry args={[r + 0.1, r + 0.5, 12, 1, 0, 0.55]} />
                <meshStandardMaterial
                  color="#6F93D2"
                  metalness={0.8}
                  roughness={0.25}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}
            {i % 4 === 2 ? (
              <mesh>
                <circleGeometry args={[r, 48]} />
                <meshPhysicalMaterial
                  color="#9CC2FF"
                  transparent
                  opacity={0.07}
                  roughness={0.02}
                  metalness={0.3}
                  envMapIntensity={1.6}
                  depthWrite={false}
                />
              </mesh>
            ) : null}
          </group>
        );
      })}
      <Pop t={at(7.24) - 1} position={[0, 0.15, -7.2]} speed={1.5}>
        <Word
          k="one"
          size={2}
          depth={0.4}
          {...GOLD}
          metal={0.3}
          glow={0.18}
          centre
        />
      </Pop>
      <Pop t={at(8.1)} position={[0, 0, -16]} speed={1.6}>
        <Word
          k="client"
          size={0.72}
          depth={0.3}
          {...CHALK}
          side="#7FA4E0"
          centre
        />
      </Pop>
      {Array.from({ length: 9 }, (_, k) => (
        <group
          key={k}
          position={[0, 0, -25 - k * 0.02]}
          rotation={[0, 0, (k * Math.PI * 2) / 9 + iris * 0.9]}
        >
          <mesh position={[1.55 + iris * 3.2, 0.5, 0]} rotation={[0, 0, 0.5]}>
            <circleGeometry args={[2.1, 3]} />
            <meshStandardMaterial
              color="#1C3568"
              metalness={0.8}
              roughness={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0, -28]}>
        <circleGeometry args={[2.3, 40]} />
        <meshBasicMaterial color="#F0A868" fog={false} />
      </mesh>
    </group>
  );
};

/* 3. Heat, then cold ------------------------------------------------------ */

/** An anonymous phone going soft over the edge of a block. Not a real model. */
const Wilt: React.FC<{
  readonly melt: number;
  readonly position: V3;
  readonly turn: number;
  readonly color: string;
  readonly h: number;
}> = ({ melt, position, turn, color, h }) => {
  const step = Math.round(melt * 60) / 60;
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 0.1, 2.1, 6, 3, 40);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    const L = 2.1;
    const hold = 0.95;
    // centre line: flat on the block, then bending down more and more
    const line: [number, number, number][] = [];
    let [y, z] = [0, 0];
    for (let i = 0; i <= 200; i++) {
      const s = (i / 200) * L;
      const a = s < hold ? 0 : Math.min(1.5, (s - hold) * 2.6) * step;
      line.push([y, z, a]);
      z += (L / 200) * Math.cos(a) * (1 + step * 0.16);
      y -= (L / 200) * Math.sin(a) * (1 + step * 0.3);
    }
    for (let i = 0; i < p.count; i++) {
      const s = p.getZ(i) + L / 2;
      const [cy, cz, a] = line[Math.round((s / L) * 200)];
      const tip = Math.max(0, (s - hold) / (L - hold));
      const t = p.getY(i) * (1 + step * tip * 0.9);
      const edge =
        Math.min(s, L - s) < 0.14
          ? 1 - ((0.14 - Math.min(s, L - s)) / 0.14) ** 2 * 0.12
          : 1;
      p.setXYZ(
        i,
        p.getX(i) *
          edge *
          (1 - step * tip * 0.16 + 0.1 * step * Math.max(0, tip - 0.75)),
        cy + t * Math.cos(a),
        cz + t * Math.sin(a) - hold,
      );
    }
    g.computeVertexNormals();
    return g;
  }, [step]);
  const look: Look = { color, rough: 0.28, coat: 0.5 };
  return (
    <group position={position} rotation={[0, turn, 0]}>
      <Plate
        w={1.35}
        h={1.35}
        r={0.1}
        d={h}
        position={[0, h / 2, -0.66]}
        rotation={[-Math.PI / 2, 0, 0]}
        color="#F6D9B8"
        rough={0.7}
      />
      <group position={[0, h + 0.05, 0]}>
        <mesh geometry={geo} castShadow receiveShadow>
          <Mat {...look} />
        </mesh>
        <Plate
          w={0.42}
          h={0.42}
          r={0.21}
          d={0.07}
          position={[-0.2, 0.07, -0.68]}
          rotation={[-Math.PI / 2, 0, 0]}
          color="#3A2A24"
          rough={0.2}
          coat={1}
        />
      </group>
      {melt > 0.55 ? (
        <Ball
          r={0.3}
          position={[0.1, 0.02, 0.3]}
          scale={[1.2 * (melt - 0.5) * 2, 0.16, 0.9 * (melt - 0.5) * 2]}
          {...look}
        />
      ) : null}
    </group>
  );
};
export const Heat: React.FC = () => {
  const f = useCurrentFrame();
  const melt = (d: number) => ease(f, at(10.7) + d, at(12.2) + d);
  const cold = f - at(13);
  const rise = spring(f, at(12.75), 0.75, 0.8);
  const open = ease(f, at(14.1), at(14.95));
  return (
    <group position={[C, 0, 0]}>
      <mesh position={[0.4, 5.2, -52]} scale={1 - ease(f, at(12.7), at(13.5))}>
        <circleGeometry args={[7.2, 64]} />
        <meshBasicMaterial color="#FFF0D2" fog={false} />
      </mesh>
      <Pop t={at(9.35)} position={[0, 0.5, -2.2]}>
        <Word k="hotq" size={0.6} depth={0.3} {...COPPER} />
      </Pop>
      <Pop
        t={at(10.9)}
        position={[-0.15 - 0.44 * ease(f, at(11.1), at(11.75)), 2.5, -10.6]}
      >
        <Word
          k="heat"
          size={0.86}
          depth={0.4}
          color="#FFF4E2"
          side="#E08A45"
          rough={0.4}
          glow={0.12}
        />
      </Pop>
      {cold < 40 ? (
        <>
          <Wilt
            position={[-1.05, 0, -8]}
            turn={0.5}
            h={1.25}
            melt={melt(-4)}
            color="#F4EFE6"
          />
          <Wilt
            position={[1.25, 0, -7.2]}
            turn={-0.45}
            h={0.95}
            melt={melt(0)}
            color="#8FA2B8"
          />
          <Wilt
            position={[2.3, 0, -11.6]}
            turn={-0.5}
            h={1.5}
            melt={melt(6)}
            color="#E9B98C"
          />
        </>
      ) : null}
      {rise > 0 ? (
        <group position={[0, 1.18 - (1 - rise) * 2.6, -16]}>
          <Ace
            open={open}
            cold={ease(f, at(14.5), at(15))}
            rotation={[0, 0, 0]}
          />
        </group>
      ) : null}
      <Pop t={at(14.5)} position={[0.2, 2.42, -15.6]}>
        <group rotation={[0, 1.15, 0]}>
          <Word
            k="cooling"
            size={0.6}
            depth={0.2}
            color="#FFFFFF"
            side="#2C7F88"
            rough={0.5}
            glow={0.35}
          />
        </group>
      </Pop>
      <Steam
        from={at(14.9)}
        position={[0, 0.9, -15.62]}
        n={22}
        spread={1}
        size={0.34}
        speed={1.3}
      />
    </group>
  );
};

/* 4. Inside the cooling chamber: how steam carries heat away --------------- */

const LOOP = (u: number): V3 => {
  // up as steam, across the cold plate, down as a drop, back along the floor
  const t = ((u % 1) + 1) % 1;
  if (t < 0.38) return [0.12 * Math.sin(t * 20), 0.35 + (t / 0.38) * 2.35, 0];
  if (t < 0.6) return [((t - 0.38) / 0.22) * 0.98, 2.78, 0];
  if (t < 0.8) return [0.98, 2.72 - ((t - 0.6) / 0.2) ** 2 * 2.5, 0];
  return [0.98 * (1 - (t - 0.8) / 0.2), 0.24, 0];
};
export const Chamber: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f - at(17.72)) / 62;
  const hot = usePaint(
    256,
    64,
    (g) => {
      const l = g.createLinearGradient(0, 0, 256, 0);
      for (const [p, c] of [
        [0, "#2E7F88"],
        [0.3, "#B9744A"],
        [0.5, "#FFC07A"],
        [0.7, "#B9744A"],
        [1, "#2E7F88"],
      ] as const)
        l.addColorStop(p, c);
      g.fillStyle = l;
      g.fillRect(0, 0, 256, 64);
    },
    "hot",
  );
  return (
    <group position={[D, 0, 0]}>
      <pointLight
        position={[0, 0.7, 1]}
        intensity={7}
        distance={5}
        color="#FF9E55"
      />
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.24, 3]} />
        <meshStandardMaterial
          map={hot}
          emissiveMap={hot}
          emissive="#ffffff"
          emissiveIntensity={0.35}
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>
      <Plate
        w={1}
        h={1}
        r={0.1}
        d={0.16}
        position={[0, 0.03, 1.02]}
        rotation={[0, 0, 0]}
        scale={[1, 0.18, 1]}
        color="#FFB066"
        glow={0.8}
      />
      <Box
        size={[4.4, 0.26, 3]}
        position={[0, 3.08, 0]}
        color="#CDE9F4"
        metal={0.55}
        rough={0.22}
      />
      {[-1.6, -0.55, 0.55, 1.6].flatMap((x) =>
        [-0.95, 0.15].map((z) => (
          <Rod
            key={`${x}${z}`}
            r={0.05}
            h={2.8}
            position={[x, 1.55, z - 0.4]}
            color="#C98553"
            metal={0.85}
            rough={0.3}
          />
        )),
      )}
      {Array.from({ length: 22 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const u = t * 0.75 + i / 22;
        const [x, y] = LOOP(u);
        const v = ((u % 1) + 1) % 1;
        const z = ((i * 7) % 5) * 0.28 - 0.75;
        const gas = v < 0.5;
        const size =
          v < 0.38
            ? 0.1 + v * 0.45
            : v < 0.6
              ? 0.27 - (v - 0.38) * 0.85
              : 0.085;
        return (
          <Ball
            key={i}
            r={1}
            scale={
              gas
                ? size
                : [
                    size * 0.9,
                    size * (v > 0.6 && v < 0.8 ? 1.35 : 0.7),
                    size * 0.9,
                  ]
            }
            position={[x * side * (1 + 0.12 * Math.sin(i * 3)), y, z]}
            color={gas ? "#FFFFFF" : "#BFEBFF"}
            rough={gas ? 0.9 : 0.04}
            metal={gas ? 0 : 0.25}
            opacity={gas ? 0.42 : 0.92}
            coat={gas ? 0 : 1}
          />
        );
      })}
      <Steam
        from={at(17.72)}
        position={[0, 0.3, 0.1]}
        n={20}
        spread={0.7}
        size={0.36}
        speed={1.1}
      />
      <Ball
        r={0.17}
        scale={[1, 1.25, 1]}
        position={[
          1,
          lerp(2.7, 0.12, ease(f, at(19.9), ONTO_CHIP) ** 1.4),
          0.25,
        ]}
        color="#8FD3EA"
        rough={0.02}
        metal={0.35}
        coat={1}
        opacity={f > at(19.8) ? 0.78 : 0.0001}
      />
    </group>
  );
};

/* 5. Chip, engine, road --------------------------------------------------- */

const Chip: React.FC<{ readonly hot: number; readonly label?: boolean }> = ({
  hot,
  label = true,
}) => {
  const c = `#${new THREE.Color("#5C6672").lerp(new THREE.Color("#F0702A"), hot).getHexString()}`;
  return (
    <group>
      {[0, 1, 2, 3].map((s) => (
        <group key={s} rotation={[0, (s * Math.PI) / 2, 0]}>
          {Array.from({ length: 9 }, (_, i) => (
            <Box
              key={i}
              size={[0.1, 0.06, 0.34]}
              position={[(i - 4) * 0.19, 0.05, 1.08]}
              {...GOLD}
            />
          ))}
        </group>
      ))}
      <Plate
        w={2}
        h={2}
        r={0.14}
        d={0.32}
        bevel={0.04}
        position={[0, 0.2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        color={c}
        metal={0.6}
        rough={0.32}
        glow={hot * 0.55}
      />
      <Plate
        w={1.66}
        h={1.66}
        r={0.1}
        d={0.05}
        position={[0, 0.37, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        color={c}
        metal={0.5}
        rough={0.4}
        glow={hot * 0.5}
      />
      {label ? (
        <Word
          k="cpu"
          size={0.42}
          depth={0.06}
          centre
          position={[0, 0.42, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          color="#F4F7FA"
          rough={0.4}
        />
      ) : null}
    </group>
  );
};
export const Engine: React.FC = () => {
  const f = useCurrentFrame();
  const hot = ease(f, at(22.3), at(22.95));
  const build = (d: number) => spring(f, at(23.1) + d, 1.3, 0.9);
  const rev =
    f < at(23.3) ? 0 : (f - at(23.3)) * (0.5 + 0.5 * ease(f, at(23.3), at(24)));
  const shake = ease(f, at(23.5), at(24)) * 0.018;
  const sh = (k: number) => Math.sin(f * 2.3 * k) * shake;
  const gone = spring(f, at(24.2), 1.2);
  return (
    <group position={[E, 0, 0]}>
      <Plate
        w={3.1}
        h={3.1}
        r={0.3}
        d={0.12}
        position={[0, 0.06, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        {...TITAN}
      />
      <group position={[sh(1), 0.12 + Math.abs(sh(1.3)), sh(1.7)]}>
        <Chip hot={hot} label={f < at(23.1)} />
        {build(0) > 0 ? (
          <>
            <Box
              size={[1.5, 0.55, 1.1]}
              position={[0, 0.4 + 0.3 * build(0), 0]}
              scale={[1, build(0), 1]}
              {...TITAN}
            />
            {[-0.36, 0.36].flatMap((z, j) =>
              [-0.5, 0, 0.5].map((x, i) => {
                const s = build(2 + i * 2 + j);
                const lift = Math.sin(rev + i * 2.1 + j * Math.PI) * 0.13;
                return s > 0 ? (
                  <group
                    key={`${x}${z}`}
                    position={[x, 0.95, z]}
                    rotation={[z * 1.05, 0, 0]}
                    scale={[1, s, 1]}
                  >
                    <Rod
                      r={0.19}
                      h={0.62}
                      position={[0, 0.25, 0]}
                      color="#8F98A4"
                      metal={0.8}
                      rough={0.28}
                    />
                    {[0.02, 0.15, 0.28, 0.41].map((y) => (
                      <Rod
                        key={y}
                        r={0.245}
                        h={0.045}
                        position={[0, y, 0]}
                        color="#C9D0D8"
                        metal={0.75}
                        rough={0.3}
                      />
                    ))}
                    <Rod
                      r={0.14}
                      h={0.34}
                      position={[0, 0.66 + lift, 0]}
                      color="#E98A4B"
                      metal={0.7}
                      rough={0.25}
                      glow={0.25}
                    />
                    <Rod
                      r={0.17}
                      h={0.07}
                      position={[0, 0.85 + lift, 0]}
                      {...GOLD}
                    />
                  </group>
                ) : null;
              }),
            )}
            <group position={[0, 0.78, 0.64]} scale={build(5)}>
              {[
                [0, 0, 0.34],
                [-0.5, 0.22, 0.17],
                [0.5, 0.22, 0.17],
              ].map(([x, y, r], i) => (
                <group
                  key={i}
                  position={[x, y, 0]}
                  rotation={[Math.PI / 2, rev * (0.34 / r), 0]}
                >
                  <Rod
                    r={r}
                    h={0.12}
                    color="#4A535E"
                    metal={0.7}
                    rough={0.35}
                  />
                  <Rod r={r * 0.55} h={0.15} {...GOLD} />
                  <Box size={[r * 1.5, 0.16, 0.05]} color="#2F3740" />
                </group>
              ))}
              <mesh position={[0, 0.1, 0]}>
                <torusGeometry args={[0.52, 0.028, 8, 48]} />
                <Mat color="#2F3740" rough={0.7} />
              </mesh>
            </group>
          </>
        ) : null}
      </group>
      <Steam
        from={at(23.5)}
        position={[0, 1.7, 0]}
        n={18}
        spread={1}
        size={0.3}
        speed={1.5}
        color="#FFF3E8"
      />
      <Pop t={at(23.35)} position={[0, 2.35, 0]}>
        <group scale={1 - ease(f, at(24.05), at(24.25)) + 0.001}>
          <Word k="engine" size={0.46} depth={0.22} {...INK} />
        </group>
      </Pop>
      {gone > 0 ? (
        <group position={[0, 2.62, 0.3]} rotation={[0, 0.15, 0]} scale={gone}>
          {/* the part that is missing: only its outline */}
          <Plate
            w={1.15}
            h={0.95}
            r={0.08}
            d={0.05}
            frame={0.05}
            color="#E0702D"
            glow={0.6}
          />
          {[-0.32, -0.16, 0, 0.16, 0.32].map((x) => (
            <Box
              key={x}
              size={[0.018, 0.8, 0.02]}
              position={[x, 0, 0]}
              color="#E0702D"
              glow={0.5}
              opacity={0.45}
            />
          ))}
          <Word
            k="q"
            size={0.8}
            depth={0.1}
            centre
            position={[0, 0, 0.08]}
            {...COPPER}
          />
        </group>
      ) : null}
      <Pop t={at(24.45)} position={[0, 3.2, 0.2]}>
        <group rotation={[0, 0.15, 0]}>
          <Word k="norad" size={0.47} depth={0.2} {...COPPER} />
        </group>
      </Pop>
    </group>
  );
};

export const Road: React.FC = () => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const s = roundRect(1.5, 0.16, 0.07) as THREE.Shape;
    const n = 220;
    const ring = s.getPoints(5);
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const p = ROAD.getPointAt(i / n);
      const t = ROAD.getTangentAt(i / n);
      const up = new THREE.Vector3(0, -t.z, t.y).normalize();
      for (const q of ring)
        pos.push(p.x + q.x, p.y + up.y * q.y, p.z + up.z * q.y);
    }
    const m = ring.length;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m - 1; j++) {
        const a = i * m + j;
        idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  const u = progress(f);
  const p = car(f);
  const t = ROAD.getTangentAt(u);
  const pitch = Math.atan2(t.y, -t.z);
  const tired = ease(f, at(27.6), at(28.2));
  return (
    <group position={[E, 0, 0]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#F7EEDC"
          roughness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const z = -14 - i * 1.9;
        const on = p.z < z + 0.5;
        return (
          <group key={i} position={[0, 5.05, z]}>
            {[-0.66, 0.66].map((x) => (
              <Rod
                key={x}
                r={0.05}
                h={on ? 0.55 : 0.28}
                position={[x, on ? 0.3 : 0.18, 0]}
                color={on ? "#0F8A62" : "#C9B48A"}
                glow={on ? 0.25 : 0}
                rough={0.4}
              />
            ))}
            <Box
              size={[1.1, 0.012, 0.09]}
              position={[0, 0.045, 0]}
              color={on ? "#D9B26A" : "#E4D5B4"}
            />
          </group>
        );
      })}
      <Pop t={at(25.72)} position={[-0.2, 5.1, -22.5]}>
        <group position={[0, 1.2, 0]}>
          <Word k="good" size={0.95} depth={0.3} {...EMERALD} />
        </group>
      </Pop>
      <Pop t={at(26.25)} position={[0, 5.1, -32]}>
        <group position={[0, 1.55, 0]}>
          <Word k="ten" size={1.9} depth={0.5} {...GOLD} />
        </group>
        <group position={[0, 0.62, 0]}>
          <Word k="minutes" size={0.62} depth={0.3} {...INK} />
        </group>
      </Pop>
      {f >= at(27.85) ? (
        <group
          position={[
            0,
            lerp(3.7, 1.15, ease(f, at(27.85), at(28.5)) ** 1.5),
            -41.5,
          ]}
          rotation={[0, 0, -0.16 * ease(f, at(28.1), at(28.5))]}
        >
          <Word k="falls" size={1.05} depth={0.36} {...COPPER} />
        </group>
      ) : null}
      <group
        position={[p.x, p.y, p.z]}
        rotation={[pitch, 0, tired * 0.12 * Math.sin(f / 2)]}
      >
        <group position={[0, 0.27, 0]} scale={0.34}>
          <Chip hot={1} />
        </group>
        {[-0.42, 0.42].flatMap((x) =>
          [-0.28, 0.28].map((z) => (
            <group
              key={`${x}${z}`}
              position={[x, 0.21, z]}
              rotation={[-u * 300, 0, Math.PI / 2]}
            >
              <Rod r={0.14} h={0.12} color="#2D343D" rough={0.7} />
              <Rod r={0.07} h={0.13} {...GOLD} />
            </group>
          )),
        )}
      </group>
      <Steam
        from={at(27.3)}
        position={[p.x, p.y + 0.5, p.z + 0.3]}
        n={16}
        spread={0.4}
        size={0.28}
        speed={2}
        color="#FFE9D6"
        dir={[0, 0.6, 0.7]}
      />
    </group>
  );
};

/* 6. The balance ---------------------------------------------------------- */

const Pan: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly tilt: number;
  readonly children: React.ReactNode;
}> = ({ x, y, tilt, children }) => (
  <group position={[x, y, 0]} rotation={[0, 0, tilt]}>
    {[0, 1, 2].map((i) => {
      const a = (i * Math.PI * 2) / 3 + 0.5;
      const [px, pz] = [Math.cos(a) * 0.52, Math.sin(a) * 0.52];
      const len = Math.hypot(0.52, 1.75);
      const dir = new THREE.Vector3(px, -1.75, pz).normalize();
      const e = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir,
        ),
      );
      return (
        <Rod
          key={i}
          r={0.011}
          h={len}
          position={[px / 2, -0.875, pz / 2]}
          rotation={[e.x, e.y, e.z]}
          {...GOLD}
        />
      );
    })}
    <Rod r={0.44} top={0.58} h={0.09} position={[0, -1.79, 0]} {...GOLD} />
    <group position={[0, -1.745, 0]}>{children}</group>
  </group>
);
export const Scale: React.FC = () => {
  const f = useCurrentFrame();
  const [a, b] = [at(30.22), at(31.36)];
  const hit = (t: number, k: number) =>
    f < t ? 0 : 1 - Math.exp(-(f - t) / 9) * Math.cos((f - t) * 0.33 * k);
  const tilt = 0.2 * hit(a, 1) - 0.2 * hit(b, 1.1);
  const drop = (t: number) =>
    f < t - 9 ? 7 : f < t ? 7 * ((t - f) / 9) ** 2 : 0;
  const arm = 0.98;
  return (
    <group position={[E, 0, -56]}>
      <Rod r={0.62} top={0.5} h={0.16} position={[0, 0.08, 0]} {...GOLD} />
      <Rod r={0.07} top={0.045} h={3.1} position={[0, 1.65, 0]} {...GOLD} />
      <Ball r={0.11} position={[0, 3.25, 0]} {...GOLD} />
      <group position={[0, 3.1, 0]} rotation={[0, 0, tilt]}>
        <Plate w={arm * 2 + 0.16} h={0.1} r={0.05} d={0.08} {...GOLD} />
      </group>
      <Pan
        x={-arm * Math.cos(tilt)}
        y={3.1 - arm * Math.sin(tilt)}
        tilt={Math.sin(f / 9) * 0.02}
      >
        <group position={[0, drop(a), 0]} visible={f >= a - 9}>
          <Ace scale={0.56} position={[0, 0.595, 0]} rotation={[0, 0.25, 0]} />
        </group>
      </Pan>
      <Pan
        x={arm * Math.cos(tilt)}
        y={3.1 + arm * Math.sin(tilt)}
        tilt={Math.sin(f / 9 + 1) * 0.02}
      >
        <group position={[0, drop(b), 0]} visible={f >= b - 9}>
          {/* the customer: a simple figure in the colour of the hand */}
          <Rod r={0.27} top={0.1} h={0.66} position={[0, 0.33, 0]} {...HAND} />
          <Ball
            r={0.13}
            scale={[1.25, 0.5, 1.25]}
            position={[0, 0.69, 0]}
            {...CUFF}
          />
          <Ball r={0.2} position={[0, 0.91, 0]} {...HAND} />
        </group>
      </Pan>
      <Pop t={at(29.64)} position={[0, 3.62, 0]}>
        <group
          scale={
            1 +
            0.14 *
              Math.max(
                0,
                spring(f, at(30.8), 1.4) - ease(f, at(30.9), at(31.3)),
              )
          }
        >
          <Word k="fair" size={0.56} depth={0.24} {...INK} />
        </group>
      </Pop>
      <Pop t={a} position={[-0.95, 0.72, 0.75]}>
        <Word
          k="phone"
          size={0.31}
          depth={0.12}
          color="#4F78BE"
          side="#33568F"
          rough={0.3}
        />
      </Pop>
      <Pop t={b} position={[0.92, 0.72, 0.75]}>
        <Word k="client" size={0.31} depth={0.12} {...EMERALD} />
      </Pop>
    </group>
  );
};

/* 7. Not "sell" but "the right way": pieces that only make sense from one place */

const PIECES = (() => {
  // the two strokes of a tick, cut into bars
  const strokes: [V3, V3][] = [
    [
      [-1.05, 0.05, 0],
      [-0.32, -0.72, 0],
    ],
    [
      [-0.32, -0.72, 0],
      [1.15, 1.0, 0],
    ],
  ];
  const out: { x: number; y: number; w: number; a: number; k: number }[] = [];
  const near = [0.52, 1.5, 0.72, 1.9, 0.6, 1.28, 0.45, 1.7, 0.82, 1.4];
  strokes.forEach(([p, q], s) => {
    const n = s ? 7 : 3;
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) + (s ? 0.2 : 0);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const along0 = len * t - (s ? 0.2 : 0);
      out.push({
        x: p[0] + Math.cos(a) * along0,
        y: p[1] + Math.sin(a) * along0,
        w: len / n + 0.012,
        a,
        k: near[out.length % near.length],
      });
    }
  });
  return out;
})();
/** Selling for the sake of selling: it rains coins, then the word is knocked over and they scatter. */
const Coins: React.FC = () => {
  const f = useCurrentFrame();
  const hit = Math.max(0, f - at(32.75) - 9);
  return (
    <group position={[E, 0, -66.3]}>
      {STEAM.concat(STEAM.map(([a, b, c, d]) => [d, c, a, b] as const))
        .slice(0, 44)
        .map(([a, b, c, d], i) => {
          const born = at(31.5) + a * 26;
          const t = (f - born) / 30;
          if (t < 0) return null;
          const fall = 7 - 9 * t * t;
          const rest = 0.03 + (i % 3) * 0.05;
          const landed = Math.sqrt((7 - rest) / 9);
          const y =
            fall > rest
              ? fall
              : rest +
                0.35 *
                  Math.abs(Math.sin((t - landed) * 9)) *
                  Math.exp(-(t - landed) * 5);
          const out = hit * 0.13 * (0.6 + b);
          const [x, z] = [(b - 0.5) * 3.6, (c - 0.35) * 3];
          const far = Math.hypot(x, z) + 0.2;
          const spin =
            fall > rest ? t * 9 + d * 6 : Math.exp(-(t - landed) * 5) * 1.2;
          return (
            <Rod
              key={i}
              r={0.15}
              h={0.045}
              position={[
                x + (x / far) * out,
                y + Math.max(0, hit * 0.11 - hit * hit * 0.009) * (0.5 + d),
                z + (z / far) * out,
              ]}
              rotation={[
                spin + (hit && hit < 13 ? hit * 0.5 : 0),
                0,
                spin * 0.6,
              ]}
              {...GOLD}
            />
          );
        })}
    </group>
  );
};
export const RightWay: React.FC = () => {
  const f = useCurrentFrame();
  const knock = f < at(32.75) ? 0 : Math.min(1, ((f - at(32.75)) / 13) ** 2);
  const bump =
    f > at(32.75) + 13
      ? Math.exp(-(f - at(32.75) - 13) / 4) * 0.06 * Math.abs(Math.sin(f))
      : 0;
  const shown = ease(f, at(33.5), at(34.3));
  const glow = ease(f, at(35.3), at(35.5)) * 0.35;
  return (
    <>
      {f < at(34.2) ? <Coins /> : null}
      <Gates x={E} from={-74} n={6} step={6} />
      <group
        // not before the scales have left the picture
        visible={f >= at(31.98) - 9}
        position={[E, 0, -66.5]}
        rotation={[-(Math.PI / 2 - 0.05) * knock + bump, 0, 0]}
      >
        <Word
          k="sell"
          size={1.25}
          depth={0.42}
          color="#B9C1CB"
          side="#8893A1"
          metal={0.3}
          rough={0.5}
        />
      </group>
      {PIECES.map((p, i) => {
        const S = 1.15;
        const q = new THREE.Vector3(
          TICK[0] + p.x * S,
          TICK[1] + p.y * S,
          TICK[2],
        );
        const v = new THREE.Vector3(...EYE);
        q.sub(v).multiplyScalar(p.k).add(v);
        const grow = Math.min(1, Math.max(0, shown * 2.2 - i * 0.12));
        return grow > 0 ? (
          <group
            key={i}
            position={[q.x, q.y, q.z]}
            scale={S * p.k * (1 - (1 - grow) ** 3)}
            rotation={[0, 0, p.a]}
          >
            <Box
              size={[p.w, 0.46, 0.14]}
              color="#12A06F"
              rough={0.22}
              coat={0.8}
              glow={glow}
            />
          </group>
        ) : null;
      })}
      <Pop t={at(35.36)} position={[E, 0, -78.5]}>
        <Word
          k="right"
          size={0.82}
          depth={0.3}
          color="#FFFFFF"
          side="#2FA37A"
          rough={0.35}
        />
      </Pop>
    </>
  );
};

/* 8. The price that is not said ------------------------------------------- */

export const Price: React.FC = () => {
  const f = useCurrentFrame();
  const paint = (rest: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#FFF9EC";
    g.fillRect(0, 0, 2048, 160);
    g.fillStyle = "#4B340D";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.save();
    for (let i = 0; i < 10; i++) {
      g.save();
      g.translate(102 + i * 204.8, 80);
      g.rotate(Math.PI / 2);
      g.font = "900 190px MasterRubik";
      // a drum at rest shows nothing that could be read as a price
      if (i === 0 || !rest) g.fillText(i === 0 ? "؟" : String(i), 0, 8);
      g.restore();
      g.fillStyle = "#D9B26A";
      g.fillRect(i * 204.8 - 3, 0, 6, 160);
      g.fillStyle = "#4B340D";
    }
    g.restore();
  };
  const strip = usePaint(2048, 160, paint(false), "strip");
  const quiet = usePaint(2048, 160, paint(true), "quiet");
  return (
    <group position={[E, -3.2 * (1 - spring(f, at(35.72), 1.1, 0.7)), -95]}>
      <Plate
        w={2.75}
        h={1.5}
        r={0.3}
        d={0.5}
        position={[0, 1.15, -0.45]}
        {...GOLD}
      />
      <Plate
        w={2.75}
        h={1.5}
        r={0.3}
        d={0.12}
        frame={0.16}
        position={[0, 1.15, 0.5]}
        {...GOLD}
      />
      <Rod
        r={0.09}
        h={0.5}
        position={[1.55, 1.2, 0]}
        rotation={[0, 0, Math.PI / 2]}
        {...GOLD}
      />
      {[0, 1, 2, 3].map((i) => {
        const stop = at(38.1) + i * 4;
        const spin = (t: number) =>
          t < stop
            ? (t - stop) * (0.52 + i * 0.06)
            : Math.sin((t - stop) * 0.9) * 0.16 * Math.exp(-(t - stop) / 4);
        // turns so that the question mark faces the camera when it stops
        return (
          <mesh
            key={i}
            castShadow
            position={[-0.93 + i * 0.62, 1.15, 0]}
            rotation={[spin(f) - 0.33, 0, 0]}
          >
            <group rotation={[0, 0, Math.PI / 2]}>
              <mesh rotation={[0, FACE, 0]}>
                <cylinderGeometry args={[0.66, 0.66, 0.57, 60, 1, true]} />
                <meshStandardMaterial
                  map={f < stop - 6 ? strip : quiet}
                  roughness={0.4}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          </mesh>
        );
      })}
      <Pop t={at(37.3)} position={[0, 2.1, 0]}>
        <Word
          k="price"
          size={0.8}
          depth={0.3}
          {...INK}
          color="#6B4A12"
          side="#4B340D"
        />
      </Pop>
    </group>
  );
};
const FACE = -(102 / 2048) * Math.PI * 2;

/* 9. Three colours -------------------------------------------------------- */

const Window: React.FC<{
  readonly path: string;
  readonly x?: number;
  readonly zoom?: number;
  readonly cy?: number;
}> = ({ path, zoom = 1, x = 0.5, cy = 0.5 }) => {
  const tex = useImage(path);
  const geo = useMemo(() => {
    const [w, h] = [1.46, 3.06];
    const g = new THREE.ShapeGeometry(roundRect(w, h, 0.73) as THREE.Shape, 24);
    const p = g.getAttribute("position");
    const uv = new Float32Array(p.count * 2);
    const hh = 1 / zoom;
    const ww = (hh * (w / h) * 1024) / 576;
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = x + (p.getX(i) / w) * ww;
      uv[i * 2 + 1] = 1 - cy + (p.getY(i) / h) * hh;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return g;
  }, [zoom, x, cy]);
  return tex ? (
    <mesh geometry={geo}>
      <meshBasicMaterial map={tex} fog={false} />
    </mesh>
  ) : null;
};
const pad = (n: number) => String(n).padStart(3, "0");
export const Colours: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = at(38.55);
  const clip = (len: number, from: number) =>
    pad(Math.min(len - 1, Math.max(0, f - from)));
  const gate = (x: number, rim: Look, children: React.ReactNode, i: number) => {
    const s = spring(f, t0 + 2 + i * 5, 1.1);
    return s > 0 ? (
      <group key={x} position={[x, 2.05 - (1 - s) * 3.6, 0]}>
        <Plate
          w={1.64}
          h={3.24}
          r={0.82}
          d={0.34}
          frame={0.1}
          bevel={0.03}
          {...rim}
        />
        {children}
      </group>
    ) : null;
  };
  const noir: Tone = "noir";
  return (
    <group position={[E, 0, SHELF]}>
      {gate(
        -1.78,
        GOLD,
        <Window
          path={`boukha/gold/${clip(53, at(40.1))}.jpg`}
          zoom={1.22}
          x={0.35}
          cy={0.5}
        />,
        0,
      )}
      {gate(
        0,
        TITAN,
        <>
          <Plate
            w={1.5}
            h={3.1}
            r={0.75}
            d={0.05}
            position={[0, 0, -0.12]}
            color="#8FA6C9"
            rough={0.5}
          />
          <Ace
            tone={noir}
            scale={1.02}
            position={[0, 0, 0.12]}
            rotation={[0.03, -0.34 + 0.6 * ease(f, at(41.5), at(42.6)), 0.06]}
          />
        </>,
        1,
      )}
      {gate(
        1.78,
        { color: "#8FB0E4", metal: 0.5, rough: 0.25 },
        <Window
          path={`boukha/blue/${clip(162, at(39.7))}.jpg`}
          zoom={1.15}
          x={0.5}
          cy={0.5}
        />,
        2,
      )}
      <Pop t={at(40.5)} position={[-0.25, 0, 3.4]}>
        {f < at(41.2) ? (
          <Word
            k="three"
            size={1.5 * (1 - ease(f, at(40.95), at(41.2))) + 0.001}
            depth={0.4}
            {...INK}
          />
        ) : null}
      </Pop>
      <Pop t={at(41.3)} position={[-1.78, 0.3, 0.75]}>
        <Word k="gold" size={0.56} depth={0.2} {...GOLD} side="#7E5A1E" />
      </Pop>
      <Pop t={at(41.84)} position={[0, 0.3, 0.75]}>
        <Word k="noir" size={0.6} depth={0.2} {...CHALK} />
      </Pop>
      <Pop t={at(42.7)} position={[1.78, 0.34, 0.75]}>
        <Word k="bleu" size={0.25} depth={0.14} {...INK} />
      </Pop>
    </group>
  );
};

/* 10. Comments, the word, the phone that comes back ------------------------ */

const Bubble: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly look: Look;
  readonly tail?: number;
  readonly children?: React.ReactNode;
}> = ({ w, h, look, tail = 1, children }) => (
  <group>
    <Plate w={w} h={h} r={h / 2} d={0.22} bevel={0.06} {...look} />
    <mesh
      castShadow
      position={[tail * (w / 2 - h * 0.42), -h * 0.52, 0]}
      rotation={[0, 0, tail * 0.5 + Math.PI]}
      scale={[1, 1, 0.5]}
    >
      <coneGeometry args={[h * 0.19, h * 0.42, 24]} />
      <Mat {...look} />
    </mesh>
    <group position={[0, 0, 0.13]}>{children}</group>
  </group>
);
const KEYS = ["k1", "k2", "k3", "k1"];
export const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const typed = (i: number) => at(47.8) + i * 3;
  const sent = at(48.1);
  const fly = ease(f, sent, at(48.75));
  const back = spring(f, at(48.5), 1, 0.55);
  const away = ease(f, sent, sent + 14);
  const lift = ease(f, at(47.0), at(47.6));
  const many = [
    [-0.75, 3.1, -1, 1.1, 0.42, 1, 0],
    [0.8, 2.65, -1.6, 1.3, 0.46, -1, 4],
    [-0.9, 2.2, -2.4, 1, 0.4, 1, 9],
    [0.75, 3.45, -3, 1.2, 0.42, -1, 13],
    [-0.35, 3.85, -3.6, 1.4, 0.44, 1, 17],
    [1.2, 1.95, -3.4, 1, 0.4, -1, 21],
  ];
  const end = TOTAL - 78;
  const logo = spring(f, end, 0.9, 0.7);
  return (
    <group position={[F, 0, 0]}>
      <Gates from={-9} n={6} step={6} />
      {f < at(49.4)
        ? many.map(([x, y, z, w, h, tail, d], i) => {
            const s = spring(f, at(43.8) + 2 + d * 1.3, 1.1);
            return s > 0 ? (
              <group
                key={i}
                position={[
                  x,
                  y + Math.sin(f / 14 + i) * 0.06 + (1 - s) * -1.2 + away * 5,
                  z,
                ]}
                scale={s}
                rotation={[0, -x * 0.25, 0]}
              >
                <Bubble
                  w={w}
                  h={h}
                  tail={tail}
                  look={
                    i % 3 === 1
                      ? { color: "#4F7FD0", rough: 0.3, coat: 0.5 }
                      : { color: "#FFFFFF", rough: 0.35, coat: 0.4 }
                  }
                >
                  {[-1, 0, 1].map((k) => (
                    <Ball
                      key={k}
                      r={0.055}
                      position={[
                        k * 0.2,
                        0.05 * Math.max(0, Math.sin(f / 4 - k - i)),
                        0.02,
                      ]}
                      color={i % 3 === 1 ? "#FFFFFF" : "#8FA9D6"}
                    />
                  ))}
                </Bubble>
              </group>
            ) : null;
          })
        : null}
      <Pop t={at(46.3)} position={[0, 1.15, -1]}>
        <group position={[0, lift * 1.1 + away * 6, 0]} scale={1 - lift * 0.25}>
          <Word k="comments" size={0.42} depth={0.22} {...INK} />
        </group>
      </Pop>
      {f < at(49.2)
        ? KEYS.map((k, i) => {
            const down =
              f >= typed(i) ? Math.exp(-Math.max(0, f - typed(i) - 1) / 3) : 0;
            const s = spring(f, at(47.0) + i * 2, 1.3);
            return s > 0 ? (
              <group
                key={i}
                position={[0.525 - i * 0.35, 0.16 - down * 0.06, 0.7]}
                scale={s * 0.61}
                rotation={[0.5, 0, 0]}
              >
                <Plate
                  w={0.52}
                  h={0.52}
                  r={0.11}
                  d={0.24}
                  bevel={0.05}
                  position={[0, 0.16, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  color={f >= typed(i) ? "#0F8A62" : "#FFFFFF"}
                  rough={0.35}
                  coat={0.5}
                />
                <Word
                  k={k}
                  size={0.4}
                  depth={0.03}
                  centre
                  position={[0, 0.29, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  color={f >= typed(i) ? "#FFFFFF" : "#17366B"}
                />
              </group>
            ) : null;
          })
        : null}
      {f >= at(47.8) + 2 && f < at(48.78) ? (
        <group
          position={[
            lerp(0, 0, fly),
            lerp(1.2, 1.5, fly) + Math.sin(fly * Math.PI) * 0.7,
            lerp(-0.2, -8, fly),
          ]}
          scale={spring(f, at(47.8) + 2, 1.5) * lerp(1, 0.6, fly)}
          rotation={[fly * -0.25, Math.sin(fly * 9) * 0.25, 0]}
        >
          <Bubble w={1.3} h={0.58} look={EMERALD}>
            <Word
              k="keen"
              size={0.42}
              depth={0.05}
              centre
              position={[0, 0.02, 0]}
              color="#FFFFFF"
            />
          </Bubble>
        </group>
      ) : null}
      {f >= at(48.1) ? (
        <group position={[0, 0, -8.4]}>
          {/* the same hand, now open: this time the phone comes to it */}
          <Hand
            grip={0.17}
            {...HAND}
            cuff={CUFF}
            position={[
              0.22,
              0.42 -
                0.07 *
                  Math.exp(-Math.max(0, f - at(48.62)) / 5) *
                  (f > at(48.62) ? 1 : 0),
              0.02,
            ]}
            rotation={orient([-0.93, 0.1, 0.34], [0.06, 1, 0.1])}
            scale={1.12}
          />
          <Ace
            position={[
              lerp(-4.5, 0, back),
              1.71 + Math.sin(Math.min(1, back) * Math.PI) * 0.35,
              0.02,
            ]}
            rotation={[0, (1 - back) * -3 + Math.sin(f / 26) * 0.12, 0]}
          />
          {f >= at(49) && f < end + 6 ? (
            <group
              position={[0.34, 1.42, 0.7]}
              rotation={[
                0,
                -0.15,
                Math.sin(f / 7) * 0.08 * Math.exp(-(f - at(49)) / 30) - 0.1,
              ]}
              scale={
                spring(f, at(49), 1.3) * (1 - ease(f, end - 8, end + 4)) + 0.001
              }
            >
              {/* sealed price tag */}
              <Plate
                w={0.95}
                h={0.6}
                r={0.12}
                d={0.06}
                {...COPPER}
                glow={
                  0.1 +
                  0.25 *
                    ease(f, at(49.3), at(49.5)) *
                    (0.7 + 0.3 * Math.sin(f * 0.9))
                }
              />
              <Word
                k="price"
                size={0.25}
                depth={0.03}
                centre
                position={[0, 0.1, 0.05]}
                color="#FFF4E2"
              />
              {[-1, 0, 1].map((k) => (
                <Word
                  key={k}
                  k="q"
                  size={0.2}
                  depth={0.03}
                  centre
                  position={[k * 0.17, -0.16, 0.05]}
                  color="#FFD9AE"
                />
              ))}
            </group>
          ) : null}
          <Steam
            from={at(49.2)}
            position={[0.34, 1.7, 0.6]}
            n={f < end ? 10 : 0}
            spread={0.5}
            size={0.16}
            speed={1.6}
            color="#FFD3A6"
          />
          <Pop t={at(50.1)} position={[0, 2.84, 0]}>
            <group scale={1 - ease(f, end - 10, end)}>
              <Word k="new" size={0.48} depth={0.24} {...COPPER} />
            </group>
          </Pop>
          {logo > 0 ? (
            <group position={[0, 3.17 + (1 - logo) * 2.5, 0]}>
              <Word
                k="logo"
                size={0.78}
                depth={0.2}
                position={[0, 0.44, 0]}
                {...INK}
              />
              <Word
                k="logo-master"
                size={0.165}
                depth={0.6}
                position={[0, 0.16, 0]}
                {...INK}
              />
              <Word
                k="logo-blida"
                size={0.1}
                depth={0.6}
                position={[0, -0.02, 0]}
                {...GOLD}
              />
            </group>
          ) : null}
        </group>
      ) : null}
    </group>
  );
};
