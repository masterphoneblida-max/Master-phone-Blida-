import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Mat, Plate, usePaint, type Look } from "../../cinema360/props";
import { ease, lerp, spring, type V3 } from "../../cinema360/rig";
import { A } from "../camera";
import { Island, PH, PW } from "../phone";
import { Steam, Word } from "../sets";
import shapes from "../shapes.json";

const INK: Look = { color: "#03282D", side: "#021A1E", rough: 0.6 };
const HOT: Look = { color: "#D94A05", side: "#A03503", rough: 0.5 };
const ICE: Look = { color: "#0A4F8C", side: "#063763", rough: 0.35, coat: 0.5 };
const SNOW: Look = { color: "#F7FDFF", rough: 0.75, glow: 0.12 };
const CRYSTAL: Look = { color: "#DDF6FF", rough: 0.08, coat: 1, glow: 0.3 };

/** Repeatable chance. */
const r = (i: number, k: number) => {
  const v = Math.sin((i + 1) * 127.1 * k + k * 3.7) * 43758.5453;
  return v - Math.floor(v);
};

type Bit = {
  readonly p: V3;
  readonly s: V3;
  readonly turn?: V3;
};
/** Many copies of one small thing in a single draw. */
const Swarm: React.FC<{
  readonly bits: readonly Bit[];
  readonly children: React.ReactNode;
}> = ({ bits, children }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    bits.forEach((b, i) => {
      q.setFromEuler(e.set(...(b.turn ?? [0, 0, 0])));
      m.compose(new THREE.Vector3(...b.p), q, new THREE.Vector3(...b.s));
      ref.current?.setMatrixAt(i, m);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [bits]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, bits.length]}
      frustumCulled={false}
      castShadow
    >
      {children}
    </instancedMesh>
  );
};

type Key = keyof typeof shapes;
/** Puts a word on the common line of its row, whatever its dots and tails do. */
const sit = (k: Key, size: number, line: number) => {
  const w = shapes[k] as { h: number; y?: number };
  return line + ((w.y ?? w.h / 2) - w.h / 2) * size;
};

/** Snow that lies on every upper edge of a word. */
const SnowOn: React.FC<{
  readonly k: Key;
  readonly size: number;
  readonly grow: number;
}> = ({ k, size, grow }) => {
  const spots = useMemo(() => {
    const w = shapes[k] as { h: number; s: { o: number[][] }[] };
    const out: [number, number, number][] = [];
    for (const { o } of w.s) {
      const area = o.reduce((a, [x, y], i) => {
        const [u, v] = o[(i + 1) % o.length];
        return a + x * v - u * y;
      }, 0);
      o.forEach(([x, y], i) => {
        const [u, v] = o[(i + 1) % o.length];
        const len = Math.hypot(u - x, v - y);
        const up = (-(u - x) / (len || 1)) * Math.sign(area);
        if (up < 0.72 || y < 0.05) return;
        const n = Math.max(1, Math.round(len / 0.045));
        for (let j = 0; j < n; j++) {
          const t = (j + 0.5) / n;
          out.push([x + (u - x) * t, y + (v - y) * t + w.h / 2, len]);
        }
      });
    }
    return out;
  }, [k]);
  const bits = useMemo(
    () =>
      spots.flatMap(([x, y], i) =>
        [-3, -2, -1, 0, 1, 2, 3].map((z): Bit => {
          const a = (0.013 + 0.017 * r(i, 11.3 + z * 1.7)) * grow;
          return {
            p: [
              x * size,
              (y + 0.006) * size + (r(i, 21 + z) - 0.3) * 0.02,
              z * 0.06 - 0.02 + (r(i, 31 + z) - 0.5) * 0.06,
            ],
            s: [a * 1.25, a * 0.75, a * 1.5],
          };
        }),
      ),
    [spots, size, grow],
  );
  return (
    <Swarm bits={bits}>
      <sphereGeometry args={[1, 10, 8]} />
      <Mat {...SNOW} />
    </Swarm>
  );
};

/** Scale of the glass phone and the height it stands at, on top of the second row of words. */
const K = 0.95;
export const STAND = 0.66;
const DEEP = 0.17;
const LEVEL = PH / 2 - 0.03;

const Glass: React.FC = () => {
  const f = useCurrentFrame();
  const cold = 0.45 + 0.55 * Math.min(1.12, spring(f, 13, 1.5, 0.8));
  const liquid = usePaint(
    256,
    544,
    (g) => {
      const l = g.createLinearGradient(0, 0, 0, 544);
      l.addColorStop(0, "#FF9A2B");
      l.addColorStop(0.35, "#F8741A");
      l.addColorStop(0.75, "#EC5206");
      l.addColorStop(1, "#FFB52E");
      g.fillStyle = l;
      g.fillRect(0, 0, 256, 544);
      for (let i = 0; i < 26; i++) {
        const x = r(i, 1.3) * 256;
        const y = r(i, 2.9) * 544;
        const s = g.createRadialGradient(x, y, 0, x, y, 70);
        s.addColorStop(0, "rgba(255,170,60,.3)");
        s.addColorStop(1, "rgba(255,170,60,0)");
        g.fillStyle = s;
        g.fillRect(0, 0, 256, 544);
      }
    },
    "boil",
  );
  const rime = usePaint(
    512,
    1086,
    (g) => {
      // frost: feathers that start at the rim and point inwards
      g.clearRect(0, 0, 512, 1086);
      for (const [x0, y0, x1, y1] of [
        [0, 0, 80, 0],
        [512, 0, 432, 0],
        [0, 0, 0, 80],
        [0, 1086, 0, 990],
      ]) {
        const edge = g.createLinearGradient(x0, y0, x1, y1);
        edge.addColorStop(0, "rgba(255,255,255,.8)");
        edge.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = edge;
        g.fillRect(0, 0, 512, 1086);
      }
      g.strokeStyle = "#fff";
      g.lineCap = "round";
      for (let i = 0; i < 150; i++) {
        const t = r(i, 1.7);
        const side = i % 4;
        let x = side === 0 ? 0 : side === 1 ? 512 : t * 512;
        let y = side < 2 ? t * 1086 : side === 2 ? 0 : 1086;
        let a = Math.atan2(560 - y, 256 - x) + (r(i, 3.1) - 0.5) * 1.3;
        const n = 5 + Math.floor(r(i, 4.3) * 8);
        for (let j = 0; j < n; j++) {
          const nx = x + Math.cos(a) * 13;
          const ny = y + Math.sin(a) * 13;
          g.globalAlpha = 0.85 * (1 - j / n);
          g.lineWidth = 3.4 * (1 - j / n) + 0.6;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(nx, ny);
          for (const d of [-1, 1]) {
            g.moveTo(nx, ny);
            g.lineTo(
              nx + Math.cos(a + d * 1.05) * 12 * (1 - j / n),
              ny + Math.sin(a + d * 1.05) * 12 * (1 - j / n),
            );
          }
          g.stroke();
          x = nx;
          y = ny;
          a += (r(i * 31 + j, 2.2) - 0.5) * 0.4;
        }
      }
      g.globalAlpha = 1;
    },
    "rime",
  );
  const face = useMemo(() => new THREE.PlaneGeometry(PW - 0.07, PH - 0.07), []);
  const bubbles = Array.from({ length: 64 }, (_, i): Bit => {
    const size = 0.016 + 0.052 * r(i, 1.1) ** 2.2;
    const t = ((f + 40) / (20 + 20 * r(i, 2.1)) + r(i, 3.3)) % 1;
    const grow = 0.55 + 0.45 * t;
    const y = -PH / 2 + 0.07 + t * (PH / 2 + LEVEL - 0.1);
    const wide = PW / 2 - 0.1;
    return {
      p: [
        (r(i, 4.7) * 2 - 1) * wide + Math.sin(f / 3 + i) * 0.014,
        y,
        -0.02 + 0.07 * r(i, 5.9),
      ],
      s: [
        size * grow,
        size * grow * (1.05 + 0.1 * Math.sin(f + i)),
        size * grow,
      ],
    };
  });
  const crystals = useMemo(() => {
    const out: Bit[] = [];
    for (let i = 0; i < 190; i++) {
      // walk once around the outline of the phone
      const way = ((i + r(i, 1.9) * 0.7) / 190) * (2 * PW + 2 * PH);
      let p: [number, number];
      let n: [number, number];
      if (way < PW)
        [p, n] = [
          [way - PW / 2, PH / 2],
          [0, 1],
        ];
      else if (way < PW + PH)
        [p, n] = [
          [PW / 2, PH / 2 - (way - PW)],
          [1, 0],
        ];
      else if (way < 2 * PW + PH)
        [p, n] = [
          [PW / 2 - (way - PW - PH), -PH / 2],
          [0, -1],
        ];
      else
        [p, n] = [
          [-PW / 2, -PH / 2 + (way - 2 * PW - PH)],
          [-1, 0],
        ];
      const down = n[1] < 0;
      const corner = Math.min(
        1,
        Math.hypot(PW / 2 - Math.abs(p[0]), PH / 2 - Math.abs(p[1])) / 0.1,
      );
      const l =
        (0.05 + 0.09 * r(i, 3.7) ** 3) *
        (down ? 0.5 : 1) *
        (0.4 + 0.6 * corner);
      const w = 0.03 + 0.028 * r(i, 4.9);
      const lean = (r(i, 6.7) - 0.5) * 1.1;
      const angle = Math.atan2(n[1], n[0]) - Math.PI / 2 + lean;
      out.push({
        p: [
          p[0] * 0.985 + (Math.cos(angle + Math.PI / 2) * l) / 2,
          p[1] * 0.99 + (Math.sin(angle + Math.PI / 2) * l) / 2,
          (r(i, 7.3) - 0.5) * DEEP * 1.1,
        ],
        s: [w, l, w],
        turn: [(r(i, 8.1) - 0.5) * 0.9, 0, angle],
      });
    }
    return out;
  }, []);
  const grown = crystals.map((c) => ({
    ...c,
    s: [
      c.s[0] * (0.5 + 0.6 * cold),
      c.s[1] * cold * 0.9,
      c.s[2] * (0.5 + 0.6 * cold),
    ] as V3,
  }));
  return (
    <group>
      <mesh position={[0, (LEVEL - PH / 2) / 2, -0.055]}>
        <planeGeometry args={[PW - 0.05, LEVEL + PH / 2 - 0.05]} />
        <meshBasicMaterial
          map={liquid}
          color={`hsl(28, 100%, ${96 + Math.round(3 * Math.sin(f * 1.7))}%)`}
          fog={false}
        />
      </mesh>
      <mesh position={[0, 0, -0.065]} geometry={face}>
        <Mat color="#DFF6F2" rough={0.5} />
      </mesh>
      <Swarm bits={bubbles}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial
          color="#FFB866"
          roughness={0.04}
          clearcoat={1}
          transparent
          opacity={0.8}
          emissive="#FF8A2A"
          emissiveIntensity={0.28}
        />
      </Swarm>
      <Plate
        w={PW}
        h={PH}
        r={0.115}
        d={DEEP}
        frame={0.034}
        bevel={0.014}
        color="#A6B6DF"
        metal={0.55}
        rough={0.28}
      />
      <mesh position={[0, 0, DEEP / 2 - 0.012]} geometry={face}>
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.045}
          roughness={0.03}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, DEEP / 2 - 0.006]} geometry={face}>
        <meshStandardMaterial
          map={rime}
          transparent
          opacity={Math.min(1, 0.35 + 0.65 * cold)}
          roughness={0.8}
          emissive="#ffffff"
          emissiveIntensity={0.15}
          depthWrite={false}
        />
      </mesh>
      <group position={[0, 0, DEEP / 2 - 0.055]}>
        <Island rim="#C3D2EE" />
      </group>
      <Swarm bits={grown}>
        <octahedronGeometry args={[1, 0]} />
        <Mat {...CRYSTAL} />
      </Swarm>
      <pointLight
        position={[0, -0.1, 0.7]}
        intensity={0.7}
        distance={3}
        color="#FFA23A"
      />
    </group>
  );
};

/** Bubbles that race past the lens when the camera goes through the glass. */
const Rush: React.FC = () => {
  const f = useCurrentFrame();
  const t = ease(f, 29, 47);
  if (t <= 0) return null;
  const bits = Array.from({ length: 46 }, (_, i): Bit => {
    const z = lerp(0.1, 0.62, r(i, 2.7));
    const a = (0.02 + 0.07 * r(i, 1.3) ** 1.6) * Math.min(1, t * 2.4);
    return {
      p: [
        (r(i, 3.1) - 0.5) * 0.75,
        -0.95 +
          ((r(i, 4.1) * 1.8 + (f - 29) * (0.05 + 0.05 * r(i, 5.3))) % 1.9),
        z,
      ],
      s: [a, a, a],
    };
  });
  return (
    <Swarm bits={bits}>
      <sphereGeometry args={[1, 24, 18]} />
      <meshPhysicalMaterial
        color="#FFC27A"
        roughness={0.03}
        clearcoat={1}
        transparent
        opacity={0.62}
        emissive="#FF8F33"
        emissiveIntensity={0.3}
      />
    </Swarm>
  );
};

/**
 * 0 to 46: a phone made of glass. Inside it boils, outside it freezes.
 * The camera goes through the glass and comes out in the white shop.
 */
export const Boil: React.FC = () => {
  const f = useCurrentFrame();
  const shake = Math.sin(f * 1.9) * 0.5 + Math.sin(f * 2.7) * 0.5;
  const grow = 0.55 + 0.45 * Math.min(1, spring(f, 13, 1.4, 0.7));
  const TOP = 2.9;
  const top = 0.36;
  const low = 0.43;
  const line = 0.25;
  return (
    <group position={[A, 0, 0]}>
      <group position={[0, 0, 0.1]}>
        <Word
          k="how"
          size={top}
          depth={0.3}
          position={[0.52, sit("how", top, TOP), 0]}
          {...INK}
        />
        <group
          position={[-0.55, sit("boil", top, TOP) + Math.abs(shake) * 0.012, 0]}
          rotation={[0, 0, shake * 0.022]}
          scale={[1 - shake * 0.012, 1 + shake * 0.02, 1]}
        >
          <Word k="boil" size={top} depth={0.3} {...HOT} />
        </group>
      </group>
      <Steam
        from={-40}
        position={[-0.55, 3.3, 0]}
        n={14}
        spread={0.6}
        size={0.2}
        speed={1.1}
      />
      {[-0.1, 0.34].map((x) => (
        <Steam
          key={x}
          from={-40}
          position={[x, STAND + PH * K, -0.12]}
          n={18}
          spread={0.3}
          size={0.2}
          speed={1.6}
          dir={[x * 0.9, 0.9, -0.3]}
        />
      ))}
      <group position={[0, 0, 0.05]}>
        <Word
          k="yet"
          size={low}
          depth={0.42}
          position={[0.55, sit("yet", low, line), 0]}
          {...INK}
        />
        <group position={[-0.5, sit("cold", low, line), 0]}>
          <Word k="cold" size={low} depth={0.42} {...ICE} />
          <SnowOn k="cold" size={low} grow={grow} />
        </group>
      </group>
      <group
        position={[0, STAND + (PH / 2) * K, 0]}
        rotation={[0, 0.16 * Math.sin(f / 22 - 0.4), shake * 0.004]}
        scale={K}
      >
        <Glass />
        <Rush />
      </group>
    </group>
  );
};
