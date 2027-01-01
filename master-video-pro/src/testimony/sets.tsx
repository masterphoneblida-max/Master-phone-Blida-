import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useDelayRender,
} from "remotion";
import * as THREE from "three";
import { CAIRO } from "../fonts";
import {
  clamp,
  Figure,
  Halo,
  Heart,
  LILAC,
  line,
  Phone,
  pop,
  ramp,
  RED,
  rounded,
  Say,
  Slab,
  Solid,
  useTexture,
  VIOLET,
} from "./kit3d";
import { at, chapter, talkFrames } from "./timeline";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = Easing.bezier(0.65, 0, 0.2, 1);

const Floor: React.FC<{ readonly tint: string; readonly y?: number }> = ({
  tint,
  y = -2.05,
}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, -3]}>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#160c2c" metalness={0.7} roughness={0.42} />
    </mesh>
    <Halo
      size={[9, 7]}
      color={tint}
      opacity={0.5}
      position={[0, y + 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    />
  </>
);

const Backlight: React.FC<{
  readonly a: string;
  readonly b: string;
  readonly y?: number;
}> = ({ a, b, y = 1 }) => (
  <>
    <Halo size={13} color={a} opacity={0.55} position={[-2.6, y, -5]} />
    <Halo size={11} color={b} opacity={0.42} position={[3, y - 1.5, -5.5]} />
  </>
);

/** Sparks thrown out from a point on a hit. */
const Burst: React.FC<{
  readonly from: number;
  readonly color?: string;
  readonly n?: number;
  readonly power?: number;
  readonly position?: [number, number, number];
}> = ({ from, color = RED, n = 26, power = 3, position }) => {
  const f = useCurrentFrame();
  const t = (f - from) / 26;
  if (t < 0 || t > 1) return null;
  const out = 1 - Math.pow(1 - t, 3);
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`a${from}${i}`) * Math.PI * 2;
        const r = (0.35 + random(`r${from}${i}`)) * power * out;
        const z = (random(`z${from}${i}`) - 0.2) * power * out;
        const s = 0.07 * (1 - t) * (0.5 + random(`s${from}${i}`) * 1.4);
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * r, Math.sin(a) * r - t * t * 0.8, z]}
            rotation={[a * 3 + f * 0.2, a + f * 0.17, 0]}
            scale={s}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={i % 4 ? color : "#ffffff"}
              emissive={i % 4 ? color : "#ffffff"}
              emissiveIntensity={0.9}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** One frame of the real footage as a texture. */
const useFootage = (n: number) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const handle = delayRender(`Footage frame ${n}`);
    let map: THREE.Texture | null = null;
    new THREE.TextureLoader()
      .loadAsync(
        staticFile(`testimony/honor/${String(n).padStart(4, "0")}.jpg`),
      )
      .then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        map = t;
        setTex(t);
        requestAnimationFrame(() => continueRender(handle));
      })
      .catch(cancelRender);
    return () => {
      map?.dispose();
      continueRender(handle);
    };
  }, [n, delayRender, continueRender, cancelRender]);
  return tex;
};

/** The real footage, playing on a curved panel that stands in the set. */
const Screen: React.FC<{
  readonly from: number;
  readonly start: number;
  readonly w: number;
  readonly position?: [number, number, number];
  readonly rotation?: [number, number, number];
}> = ({ from, start, w, position, rotation }) => {
  const f = useCurrentFrame();
  const map = useFootage(
    Math.min(239, Math.max(1, start + Math.round(f - from) + 12)),
  );
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, (w * 1230) / 1040, 40, 1);
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 0.07);
    return g;
  }, [w]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} position={[0, 0, -0.04]} scale={[1.025, 1.02, 1]}>
        <meshBasicMaterial color={RED} side={THREE.DoubleSide} />
      </mesh>
      {map ? (
        <mesh geometry={geo}>
          <meshBasicMaterial map={map} toneMapped={false} fog={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// 1 ---------- "A testimony of truth": the comment as a monument ----------
const Hook = () => {
  const f = useCurrentFrame();
  const second = at(9.31);
  const bubble = useMemo(() => {
    const s = rounded(4.3, 2.3, 0.5);
    const tail = new THREE.Shape();
    tail.moveTo(0.7, -1.05);
    tail.lineTo(1.5, -1.05);
    tail.lineTo(1.55, -1.85);
    const make = (d: number) =>
      new THREE.ExtrudeGeometry([s, tail], {
        depth: d,
        bevelSize: 0.06,
        bevelThickness: 0.08,
        bevelSegments: 5,
        curveSegments: 20,
      });
    return make(0.34);
  }, []);
  const settle = interpolate(f, [0, 13], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const up = ramp(f, second - 3, 12);
  return (
    <>
      <Backlight a={VIOLET} b={RED} />
      <Floor tint={RED} />
      <group
        position={[0, 0.55 + up * 1.15, 0]}
        rotation={[
          settle * 0.25 - up * 0.08,
          settle * -0.75 + Math.sin(f / 21) * 0.12,
          0,
        ]}
        scale={0.93 - up * 0.08}
      >
        <mesh geometry={bubble} position={[0, 0, -0.5]} scale={[1.03, 1.05, 1]}>
          <meshStandardMaterial
            color={RED}
            metalness={0.5}
            roughness={0.22}
            emissive={RED}
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh geometry={bubble} position={[0, 0, -0.3]}>
          <meshStandardMaterial
            color="#2b1266"
            metalness={0.55}
            roughness={0.25}
          />
        </mesh>
        <Solid
          k="haq"
          size={0.8}
          position={[0, -0.05, 0.24]}
          depth={0.22}
          glow={0.55}
          side={RED}
        />
        <Solid
          k="quote"
          size={2.1}
          position={[1.85, 1.35, 0.35]}
          rotation={[0, 0, 0.12]}
          color={RED}
          side="#7a0a18"
          depth={0.14}
          glow={0.4}
        />
      </group>
      <Say
        k="raqia"
        from={second}
        size={0.62}
        position={[0, -0.85, 0.9]}
        depth={0.2}
        color={RED}
        side="#5b0713"
        glow={0.45}
      />
      <Burst from={0} power={4} position={[0, 0.6, 0.4]} n={34} />
      <Burst from={second + 2} power={3.4} position={[0, -0.8, 0.9]} />
    </>
  );
};

// 2 ---------- The exchange: two real phones trade places ----------
const Exchange = () => {
  const f = useCurrentFrame();
  const c = chapter("exchange");
  const word = at(1.28);
  const t = line(f, c.from - 8, c.to + 10);
  const turn = inOut(t) * Math.PI * 2.5 + 0.5;
  const arrows = useMemo(() => {
    const ring = new THREE.TorusGeometry(2.05, 0.055, 12, 70, Math.PI * 0.78);
    const tip = new THREE.ConeGeometry(0.2, 0.42, 20);
    return { ring, tip };
  }, []);
  return (
    <>
      <Backlight a={VIOLET} b={RED} />
      <Floor tint={VIOLET} />
      {[0, 1].map((i) => {
        const a = turn + i * Math.PI;
        return (
          <Phone
            key={i}
            kind={i ? "oneplus" : "honor"}
            position={[
              Math.cos(a) * 1.15,
              1.05 + Math.sin(a) * 0.22,
              Math.sin(a) * 1.25,
            ]}
            rotation={[-0.06, Math.cos(a) * -0.42, Math.cos(a) * -0.1]}
            scale={0.92}
          />
        );
      })}
      <group position={[0, 0.95, 0]} rotation={[1.25, 0, 0]}>
        {[0, 1].map((i) => (
          <group key={i} rotation={[0, 0, -turn + i * Math.PI]}>
            <mesh geometry={arrows.ring}>
              <meshStandardMaterial
                color={i ? LILAC : RED}
                emissive={i ? VIOLET : RED}
                emissiveIntensity={1.1}
                metalness={0.4}
                roughness={0.3}
              />
            </mesh>
            <mesh
              geometry={arrows.tip}
              position={[2.05, -0.16, 0]}
              rotation={[0, 0, Math.PI]}
            >
              <meshStandardMaterial
                color={i ? LILAC : RED}
                emissive={i ? VIOLET : RED}
                emissiveIntensity={1.1}
              />
            </mesh>
          </group>
        ))}
      </group>
      <Say
        k="echange"
        from={word}
        size={1.05}
        position={[0, -1.35, 1.5]}
        depth={0.2}
        side={RED}
      />
      <Burst
        from={word + 2}
        color={LILAC}
        position={[0, -1.1, 1.4]}
        power={2.4}
      />
    </>
  );
};

// 3 ---------- The comment itself, and the person who wrote it ----------
const COMMENT = [
  "شهادة حق تقال في هذا المحل:",
  "معاملة راقية جداً،",
  "وأسعار جد معقولة مقارنة بالسوق.",
  "ينصحونك بكل أمانة وصدق…",
];
const useCommentTexture = () => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender("Comment card"));
  useEffect(() => {
    document.fonts
      .load(`900 60px ${CAIRO}`, "شهادة")
      .then(() => {
        const c = document.createElement("canvas");
        c.width = 1040;
        c.height = 1000;
        const g = c.getContext("2d") as CanvasRenderingContext2D;
        g.direction = "rtl";
        g.textAlign = "right";
        g.fillStyle = "#ffffff";
        g.font = `900 78px ${CAIRO}`;
        g.fillText("Billel", 740, 165);
        g.fillStyle = "#b9a7e6";
        g.font = `700 42px ${CAIRO}`;
        g.fillText("تعليق على فيديو المحل", 740, 235);
        COMMENT.forEach((t, i) => {
          g.fillStyle = i < 2 ? "#ffffff" : "#d9cff2";
          g.font = `${i < 2 ? 900 : 700} ${i < 2 ? 68 : 56}px ${CAIRO}`;
          g.fillText(t, 980, 420 + i * 125);
        });
        g.fillStyle = "#ff1f35";
        g.fillRect(1006, 355, 12, 210);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex(t);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle]);
  return tex;
};

const Owner = () => {
  const f = useCurrentFrame();
  const c = chapter("owner");
  const tex = useCommentTexture();
  const name = at(4.6);
  const p = ramp(f, c.from - 9, 20);
  const fall = line(f, c.to - 7, c.to + 6);
  const pulse = pop(f, name, 9);
  return (
    <>
      <Backlight a={RED} b={VIOLET} />
      <Floor tint={VIOLET} />
      <group
        position={[0, 0.75, -0.2]}
        rotation={[0.08, mix(0.9, -0.16, p), mix(0.2, -0.03, p)]}
      >
        <Slab
          w={4.35}
          h={4.2}
          r={0.34}
          d={0.2}
          color="#26105a"
          metal={0.7}
          rough={0.25}
        />
        <Slab
          w={4.47}
          h={4.32}
          r={0.38}
          d={0.12}
          color={RED}
          glow={0.5}
          position={[0, 0, -0.09]}
        />
        {tex ? (
          <mesh position={[0, 0, 0.13]}>
            <planeGeometry args={[4.26, 4.1]} />
            <meshBasicMaterial map={tex} transparent toneMapped={false} />
          </mesh>
        ) : null}
      </group>
      <Halo
        size={2.6}
        color={RED}
        opacity={0.5 * pulse * (1 - fall)}
        position={[1.45, 2.12, 0.5]}
      />
      {/* The avatar leaves the comment and drops towards the shop. */}
      <Figure
        body={0}
        position={[
          1.45 - fall * 1.45,
          1.67 - fall * fall * 7,
          0.45 + pulse * 0.35 + fall * 0.9,
        ]}
        rotation={[fall * 2, mix(-0.16, 0.25, pulse) + fall * 5, 0]}
        scale={0.85 + pulse * 0.3}
      />
    </>
  );
};

// 4 ---------- The commenter walks into the real shop ----------
const Shop = () => {
  const f = useCurrentFrame();
  const c = chapter("shop");
  const person = at(12.01);
  const open = ramp(f, at(12.5), 20);
  const walk = inOut(line(f, at(12.55), c.to + 6));
  const land = interpolate(f, [c.from - 6, c.from + 9], [5, 0], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const stand = pop(f, person, 10);
  return (
    <>
      <Backlight a={VIOLET} b={RED} y={2} />
      <Floor tint={RED} />
      {/* facade */}
      <Slab
        w={1.25}
        h={4.1}
        r={0.04}
        d={0.5}
        color="#24134d"
        position={[-1.95, 0, -1.2]}
      />
      <Slab
        w={1.25}
        h={4.1}
        r={0.04}
        d={0.5}
        color="#24134d"
        position={[1.95, 0, -1.2]}
      />
      <Slab
        w={5.2}
        h={1.25}
        r={0.08}
        d={0.8}
        color="#26124f"
        metal={0.7}
        position={[0, 2.55, -1.1]}
      />
      <Slab
        w={5.3}
        h={0.05}
        r={0.02}
        d={0.84}
        color={RED}
        glow={1.6}
        position={[0, 1.9, -1.1]}
      />
      <Solid
        k="logo"
        size={0.82}
        position={[-1.95, 2.58, -0.6]}
        color={RED}
        side="#6b0613"
        glow={0.9}
        depth={0.12}
      />
      <Solid
        k="logo-master"
        size={0.27}
        position={[0.42, 2.7, -0.6]}
        depth={0.14}
        glow={0.9}
        side={LILAC}
      />
      <Solid
        k="logo-blida"
        size={0.15}
        position={[0.42, 2.32, -0.6]}
        depth={0.14}
        color={RED}
        glow={0.9}
        side="#6b0613"
      />
      {/* warm interior and sliding doors */}
      <mesh position={[0, 0, -2.3]}>
        <planeGeometry args={[2.9, 4.2]} />
        <meshBasicMaterial
          color={new THREE.Color("#ffd9c2").multiplyScalar(0.25 + open * 0.75)}
          fog={false}
        />
      </mesh>
      <Halo
        size={7}
        color="#ffb48f"
        opacity={0.2 + open * 0.65}
        position={[0, 0.2, -1]}
      />
      {[-1, 1].map((k) => (
        <group key={k} position={[k * (0.66 + open * 1.15), -0.1, -1.45]}>
          <Slab
            w={1.28}
            h={3.8}
            r={0.04}
            d={0.05}
            color="#8b6ff0"
            metal={0.3}
            rough={0.1}
            opacity={0.34}
          />
          <Slab
            w={0.05}
            h={1.1}
            r={0.02}
            d={0.14}
            color="#ffffff"
            glow={0.5}
            position={[k * -0.42, 0, 0.06]}
          />
        </group>
      ))}
      <Phone
        kind="honor"
        position={[-1.95, 0.25, -0.75]}
        rotation={[0, 0.25, 0]}
        scale={0.56}
      />
      <Phone
        kind="oneplus"
        position={[1.95, 0.25, -0.75]}
        rotation={[0, -0.25, 0]}
        scale={0.56}
      />
      <Figure
        body={stand}
        position={[
          0,
          -2 + land + Math.abs(Math.sin(walk * 11)) * 0.12,
          1.1 - walk * 2.6,
        ]}
        rotation={[0, land * 1.2, 0]}
        scale={0.98}
      />
      <Burst
        from={c.from + 9}
        position={[0, -1.8, 1.1]}
        power={1.8}
        color={LILAC}
      />
    </>
  );
};

// 5 ---------- The question, in front of the real phone ----------
const Opinion = () => {
  const f = useCurrentFrame();
  const c = chapter("opinion");
  const ask = at(16.81);
  const love = at(17.7);
  const q = pop(f, ask, 10) * (1 - ramp(f, love, 6));
  const heart = pop(f, love, 8);
  return (
    <>
      <Backlight a={RED} b={VIOLET} />
      <Floor tint={VIOLET} />
      <Screen
        from={c.from}
        start={0}
        w={4}
        position={[0, 0.95, -0.9]}
        rotation={[0, Math.sin(f / 40) * 0.16, 0]}
      />
      <Solid
        k="q"
        size={3.1}
        position={[-1.15, 0.2, 1]}
        rotation={[0, Math.sin(f / 12) * 0.5 + (1 - Math.min(1, q)) * 3, 0.1]}
        scale={q}
        color={RED}
        side="#5b0713"
        depth={0.14}
      />
      <Heart
        scale={
          0.78 * heart * (1 + Math.max(0, Math.sin((f - love) / 3)) * 0.09)
        }
        position={[-1.15, 0, 1.1]}
        rotation={[0, 0.35, 0.12]}
      />
      <Burst from={love + 2} position={[-1.15, 0, 1.2]} power={2.2} />
    </>
  );
};

// 6 ---------- HONOR 400 Pro, then OnePlus Turbo 6V ----------
const Phones = () => {
  const f = useCurrentFrame();
  const c = chapter("phones");
  const swap = at(22.23) - 5;
  const s = inOut(line(f, swap, swap + 15));
  const close = 1 - ramp(f, c.from - 4, 30);
  const second = ramp(f, swap + 6, 34);
  return (
    <>
      <Backlight a={mix(0, 1, s) > 0.5 ? VIOLET : RED} b={RED} />
      <Floor tint={s > 0.5 ? LILAC : RED} />
      <mesh position={[0, -1.95, -0.2]}>
        <cylinderGeometry args={[1.5, 1.65, 0.2, 72]} />
        <meshStandardMaterial
          color="#1a1030"
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>
      <Halo
        size={[4.6, 3.4]}
        color={s > 0.5 ? LILAC : RED}
        opacity={0.7}
        position={[0, -1.82, -0.2]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      <Phone
        kind="honor"
        position={[-s * 6, mix(0.95, -0.6, close), close * 3.9 - s]}
        rotation={[
          close * 0.35,
          mix(-0.3, 0.55, 1 - close) - s * 1.8,
          close * 0.5 - 0.04,
        ]}
        scale={1.22}
      />
      <Phone
        kind="oneplus"
        position={[(1 - s) * 6 + 0.0, 0.95, (1 - s) * -1]}
        rotation={[0.02, mix(1.9, -0.35, second), 0.05]}
        scale={1.22}
      />
      <group position={[-s * 7, 0, 0]}>
        <Say
          k="honorb"
          from={at(21.21)}
          size={0.42}
          position={[-1.02, -0.72, 1.55]}
          depth={0.12}
        />
        <Say
          k="honor"
          from={at(21.61)}
          size={0.74}
          position={[-0.25, -1.32, 1.7]}
          color={RED}
          side="#5b0713"
          depth={0.16}
        />
      </group>
      <Say
        k="oneplusb"
        from={at(22.5)}
        size={0.42}
        position={[-0.72, -0.72, 1.55]}
        depth={0.12}
      />
      <Say
        k="oneplus"
        from={at(22.9)}
        size={0.63}
        position={[0, -1.32, 1.7]}
        color={RED}
        side="#5b0713"
        depth={0.16}
      />
    </>
  );
};

// 7 ---------- Advice: a compass that finds its north ----------
const Advice = () => {
  const f = useCurrentFrame();
  const c = chapter("advice");
  const lock = at(29.39);
  const t = f - (c.from - 10);
  const lost = Math.sin(t / 7) * 2.2 + Math.sin(t / 4.3) * 1.1 + t * 0.07;
  const settle = pop(f, lock - 6, 7);
  const angle = f < lock - 6 ? lost : lost * (1 - settle);
  const needle = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.25);
    s.lineTo(0.2, 0);
    s.lineTo(-0.2, 0);
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.08,
      bevelSize: 0.02,
      bevelThickness: 0.03,
      bevelSegments: 2,
    });
  }, []);
  return (
    <>
      <Backlight a={VIOLET} b={VIOLET} />
      <Floor tint={VIOLET} />
      <group
        position={[0, 1.15, 0]}
        rotation={[-0.42 + Math.sin(f / 33) * 0.08, Math.sin(f / 26) * 0.35, 0]}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.9, 1.98, 0.28, 90]} />
          <meshStandardMaterial
            color="#140a2a"
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <torusGeometry args={[1.86, 0.11, 20, 110]} />
          <meshStandardMaterial
            color="#e9e4f7"
            metalness={1}
            roughness={0.16}
          />
        </mesh>
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const big = i % 6 === 0;
          const r = big ? 1.48 : 1.55;
          return (
            <mesh
              key={i}
              position={[Math.sin(a) * r, Math.cos(a) * r, 0.17]}
              rotation={[0, 0, -a]}
            >
              <boxGeometry args={[big ? 0.07 : 0.03, big ? 0.3 : 0.15, 0.03]} />
              <meshBasicMaterial
                color={i === 0 ? RED : big ? "#ffffff" : LILAC}
              />
            </mesh>
          );
        })}
        <Halo
          size={2.4}
          color={RED}
          opacity={Math.min(1, settle) * 0.8}
          position={[0, 1.5, 0.3]}
        />
        <group rotation={[0, 0, angle]} position={[0, 0, 0.24]}>
          <mesh geometry={needle}>
            <meshStandardMaterial
              color={RED}
              emissive={RED}
              emissiveIntensity={0.5}
              metalness={0.5}
              roughness={0.2}
            />
          </mesh>
          <mesh geometry={needle} rotation={[0, 0, Math.PI]}>
            <meshStandardMaterial
              color="#ffffff"
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <sphereGeometry args={[0.17, 28, 20]} />
            <meshStandardMaterial
              color="#f4f0ff"
              metalness={1}
              roughness={0.15}
            />
          </mesh>
        </group>
      </group>
      <Say
        k="advice"
        from={lock}
        size={0.98}
        position={[0, -1.35, 1.2]}
        depth={0.2}
        side={RED}
      />
      <Burst from={lock + 2} position={[0, 2.6, 0.5]} power={2} />
    </>
  );
};

// 8 ---------- "Straight advice": the needle becomes an arrow ----------
const Client = () => {
  const f = useCurrentFrame();
  const c = chapter("client");
  const hit = at(43.1) + 4;
  const slow = interpolate(f, [c.from - 6, hit - 24, hit], [0, 0.5, 1], clamp);
  const quiver =
    f > hit ? Math.sin((f - hit) * 2.2) * 0.07 * Math.exp(-(f - hit) / 7) : 0;
  const spin = f < hit ? f * 0.22 : hit * 0.22;
  const pos: [number, number, number] = [
    mix(1.35, 0, slow),
    mix(-0.9, 1.15, slow),
    mix(4.6, -2.75, slow),
  ];
  return (
    <>
      <Backlight a={RED} b={VIOLET} />
      <Floor tint={RED} />
      <group position={[0, 1.15, -4]} rotation={[quiver, quiver * 0.6, 0]}>
        {[2.05, 1.62, 1.2, 0.78, 0.36].map((r, i) => (
          <mesh
            key={r}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0, i * 0.07]}
          >
            <cylinderGeometry args={[r, r, 0.16, 80]} />
            <meshStandardMaterial
              color={i % 2 ? "#f3efff" : RED}
              emissive={i % 2 ? "#8f7fc4" : RED}
              emissiveIntensity={0.25}
              metalness={0.3}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
      {[1.3, 2.3, 3.3].map((z, i) => {
        // Rings of air the arrow passes through.
        const gone = pos[2] < 3.6 - z * 1.6;
        return (
          <mesh
            key={z}
            position={[
              mix(1.35, 0, 0.16 * (i + 1)),
              mix(-0.9, 1.15, 0.16 * (i + 1)),
              3.6 - z * 1.6,
            ]}
            rotation={[0.25, 0.2, 0]}
          >
            <torusGeometry args={[gone ? 0.62 : 0.5, 0.012, 8, 60]} />
            <meshBasicMaterial
              color={gone ? RED : LILAC}
              transparent
              opacity={gone ? 0.85 : 0.35}
            />
          </mesh>
        );
      })}
      <group
        position={pos}
        rotation={[
          mix(0.27, 0.05, slow) + quiver,
          mix(0.2, 0, slow) + quiver,
          0,
        ]}
      >
        <group rotation={[0, 0, spin]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 2.3, 18]} />
            <meshStandardMaterial
              color="#f5f2ff"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.3]}>
            <coneGeometry args={[0.14, 0.42, 4]} />
            <meshStandardMaterial
              color={RED}
              emissive={RED}
              emissiveIntensity={0.6}
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
          {[0, 1, 2].map((i) => (
            <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
              <mesh position={[0, 0.17, 0.92]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[0.55, 0.27]} />
                <meshStandardMaterial
                  color={RED}
                  emissive={RED}
                  emissiveIntensity={0.5}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
      <Halo
        size={5}
        color="#ffffff"
        opacity={f >= hit ? 0.9 * Math.exp(-(f - hit) / 5) : 0}
        position={[0, 1.15, -3.2]}
      />
      <Burst from={hit} position={[0, 1.15, -3.2]} power={4} n={34} />
      <Say
        k="direct"
        from={at(42.66)}
        size={0.49}
        position={[0, -1.3, 1]}
        depth={0.2}
      />
    </>
  );
};

// 9 ---------- "This one, this one... I go with my eyes closed" ----------
const Eyes = () => {
  const f = useCurrentFrame();
  const a = at(44.52);
  const b = at(45.16);
  const shut = at(45.6);
  const away = ramp(f, shut - 7, 12);
  const show = ramp(f, shut - 6, 9);
  const close = inOut(line(f, shut, shut + 10));
  const eye = useMemo(() => {
    const arc = (h: number, r: number) =>
      new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-1.9, 0, 0),
          new THREE.Vector3(0, h * 2, 0.3),
          new THREE.Vector3(1.9, 0, 0),
        ),
        50,
        r,
        12,
      );
    return { lower: arc(-0.86, 0.075) };
  }, []);
  const lid = mix(1, -0.86, close);
  const upper = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-1.9, 0, 0),
          new THREE.Vector3(0, lid * 2, 0.3),
          new THREE.Vector3(1.9, 0, 0),
        ),
        50,
        0.09,
        12,
      ),
    [lid],
  );
  return (
    <>
      <Halo
        size={13}
        color={VIOLET}
        opacity={0.5 * (1 - close * 0.75)}
        position={[-2, 1, -5]}
      />
      <Halo
        size={9}
        color={RED}
        opacity={0.25 + close * 0.35}
        position={[1.5, -0.5, -5]}
      />
      <Floor tint={RED} />
      {[a, b].map((t, i) => {
        const on = pop(f, t, 9);
        const side = i ? -1 : 1;
        return (
          <group key={t} position={[side * (1.12 + away * 4.5), 0, -away * 2]}>
            <Halo
              size={[3.2, 4.6]}
              color={i ? LILAC : RED}
              opacity={0.65 * Math.min(1, on)}
              position={[0, 1.2, -0.6]}
            />
            <Phone
              kind={i ? "oneplus" : "honor"}
              position={[0, 1.15, on * 0.55]}
              rotation={[0, side * (-0.35 + on * 0.15), side * -0.05]}
              scale={0.98}
              light={0.12 + 0.38 * Math.min(1, on)}
            />
            <Say
              k="this1"
              from={t}
              size={0.72}
              position={[0, -1.05, 1]}
              depth={0.18}
              color={i ? LILAC : RED}
              side={i ? VIOLET : "#5b0713"}
            />
          </group>
        );
      })}
      {show > 0 ? (
        <group position={[0, 1.3, 0.2]} scale={(0.7 + 0.3 * show) * 1.05}>
          <mesh
            visible={close < 0.8}
            scale={[1, Math.max(0.02, 1 - close * 1.1), 0.5]}
          >
            <sphereGeometry args={[0.74 * show, 40, 30]} />
            <meshStandardMaterial
              color={VIOLET}
              metalness={0.4}
              roughness={0.12}
              emissive={VIOLET}
              emissiveIntensity={0.4}
            />
          </mesh>
          <mesh
            position={[0, 0, 0.3]}
            visible={close < 0.8}
            scale={[1, Math.max(0.02, 1 - close * 1.1), 0.5]}
          >
            <sphereGeometry args={[0.34 * show, 30, 20]} />
            <meshStandardMaterial
              color="#05030b"
              roughness={0.05}
              metalness={0.4}
            />
          </mesh>
          <mesh geometry={eye.lower}>
            <meshStandardMaterial
              color={RED}
              emissive={RED}
              emissiveIntensity={0.8}
            />
          </mesh>
          <mesh geometry={upper}>
            <meshStandardMaterial
              color={RED}
              emissive={RED}
              emissiveIntensity={0.9}
            />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => {
            const u = (i + 1) / 10;
            const x = -1.9 + u * 3.8;
            const y = 2 * u * (1 - u) * lid * 2;
            const dir = (u - 0.5) * 1.5;
            const down = lid < 0 ? -1 : 1;
            return (
              <group
                key={i}
                position={[x, y, 0.15]}
                rotation={[0, 0, down > 0 ? -dir : Math.PI + dir]}
              >
                <mesh position={[0, 0.25, 0]}>
                  <coneGeometry args={[0.045, 0.3, 10]} />
                  <meshStandardMaterial
                    color={RED}
                    emissive={RED}
                    emissiveIntensity={0.8}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      ) : null}
      <Say
        k="eyes"
        from={shut + 2}
        size={0.64}
        position={[0, -1.15, 1]}
        depth={0.2}
        glow={0.6}
      />
    </>
  );
};

// 10 ---------- The map: a market in front of the door, yet the road to Blida ----------
const Pin: React.FC<{
  readonly from: number;
  readonly x: number;
  readonly z: number;
  readonly k: "harrach" | "belfort" | "blida";
  readonly size: number;
  readonly color: string;
}> = ({ from, x, z, k, size, color }) => {
  const f = useCurrentFrame();
  const p = pop(f, from, 9);
  if (f < from) return null;
  const ring = ((f - from) % 34) / 34;
  return (
    <group position={[x, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.3 + ring * 1.1, 0.36 + ring * 1.14, 50]} />
        <meshBasicMaterial color={color} transparent opacity={1 - ring} />
      </mesh>
      <group position={[0, 1.5 + (1 - p) * 4, 0]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.34, 30, 22]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.55}
            metalness={0.4}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, -0.72, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.28, 1.2, 26]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.4}
            metalness={0.4}
            roughness={0.2}
          />
        </mesh>
        <group rotation={[-0.5, 0, 0]}>
          <Solid
            k={k}
            size={size}
            position={[0, 0.95, 0]}
            depth={0.18}
            side={color}
            glow={0.55}
          />
        </group>
      </group>
    </group>
  );
};

const Harrach = () => {
  const f = useCurrentFrame();
  const go = at(50.42);
  const arrive = at(50.86) + 6;
  const t = inOut(line(f, go, arrive + 8));
  const route = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1, 0.15, 0.6),
        new THREE.Vector3(-1.5, 1.1, -1),
        new THREE.Vector3(-5.5, 1.5, -1.8),
        new THREE.Vector3(-9.3, 0.15, 0.3),
      ]),
    [],
  );
  const tube = useMemo(
    () => new THREE.TubeGeometry(route, 160, 0.085, 10),
    [route],
  );
  useLayoutEffect(() => {
    tube.setDrawRange(0, Math.floor(160 * t) * 60);
  }, [tube, t]);
  const head = route.getPointAt(Math.min(0.999, t));
  const city = useMemo(() => {
    const list: { x: number; z: number; h: number; c: string }[] = [];
    for (let i = 0; i < 190; i++) {
      const x = random(`bx${i}`) * 9 - 3.6;
      const z = random(`bz${i}`) * 9 - 6.5;
      if (
        Math.hypot(x - 1, z - 0.6) < 0.75 ||
        Math.hypot(x + 0.7, z - 1.8) < 0.95
      )
        continue;
      list.push({
        x,
        z,
        h: 0.16 + random(`bh${i}`) ** 2 * 0.95,
        c: i % 6 ? "#2a1a52" : "#5b1230",
      });
    }
    for (let i = 0; i < 70; i++) {
      const x = -9.3 + (random(`cx${i}`) - 0.5) * 6;
      const z = random(`cz${i}`) * 6 - 3.5;
      if (Math.hypot(x + 9.3, z - 0.3) < 0.9) continue;
      list.push({
        x,
        z,
        h: 0.14 + random(`ch${i}`) * 0.5,
        c: i % 3 ? "#2a1a52" : "#6b1230",
      });
    }
    return list;
  }, []);
  const sellers = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: -0.7 + ((i % 4) - 1.5) * 0.34,
        z: 1.8 + (Math.floor(i / 4) - 1.5) * 0.34,
      })),
    [],
  );
  const bel = at(49.04);
  const lit = pop(f, bel, 9);
  return (
    <>
      <Halo size={14} color={VIOLET} opacity={0.5} position={[-2, 2.5, -7]} />
      <Halo size={10} color={RED} opacity={0.4} position={[3, 2, -7.5]} />
      <group
        rotation={[0.52, 0, 0]}
        position={[t * 9.3 - 0.1, -0.75, -1.2]}
        scale={0.98}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, -0.01, 0]}>
          <planeGeometry args={[40, 26]} />
          <meshStandardMaterial
            color="#0d0719"
            metalness={0.5}
            roughness={0.5}
          />
        </mesh>
        {city.map((b, i) => (
          <mesh key={i} position={[b.x, b.h / 2, b.z]}>
            <boxGeometry args={[0.3, b.h, 0.3]} />
            <meshStandardMaterial
              color={b.c}
              emissive={b.c}
              emissiveIntensity={0.55}
              metalness={0.4}
              roughness={0.4}
            />
          </mesh>
        ))}
        {/* The phone market: rows of stalls right across the street. */}
        {sellers.map((p, i) => (
          <mesh key={i} position={[p.x, 0.1, p.z]} scale={0.3 + 0.7 * lit}>
            <boxGeometry args={[0.24, 0.2, 0.24]} />
            <meshStandardMaterial
              color={i % 2 ? LILAC : "#ffffff"}
              emissive={i % 2 ? LILAC : "#ffffff"}
              emissiveIntensity={0.15 + 0.6 * lit}
            />
          </mesh>
        ))}
        {/* The Atlas above Blida. */}
        {[
          [-11.6, -4.4, 2.6],
          [-9.6, -5.2, 3.3],
          [-7.5, -4.6, 2.3],
        ].map(([x, z, h]) => (
          <mesh key={x} position={[x, h / 2 - 0.1, z]} rotation={[0, x, 0]}>
            <coneGeometry args={[h * 0.85, h, 6]} />
            <meshStandardMaterial
              color="#35206b"
              flatShading
              metalness={0.3}
              roughness={0.6}
            />
          </mesh>
        ))}
        <mesh geometry={tube}>
          <meshStandardMaterial
            color={RED}
            emissive={RED}
            emissiveIntensity={1.2}
          />
        </mesh>
        {t > 0 && t < 1 ? (
          <Halo
            size={1.8}
            color="#ffffff"
            opacity={0.9}
            position={[head.x, head.y, head.z + 0.1]}
            rotation={[-0.5, 0, 0]}
          />
        ) : null}
        <Pin
          from={at(48.34)}
          x={1}
          z={0.6}
          k="harrach"
          size={0.62}
          color={VIOLET}
        />
        <Pin
          from={bel}
          x={-0.9}
          z={1.8}
          k="belfort"
          size={0.62}
          color={LILAC}
        />
        <Pin from={arrive} x={-9.3} z={0.3} k="blida" size={0.95} color={RED} />
        <Burst from={arrive + 5} position={[-9.3, 1.5, 0.3]} power={3} />
      </group>
    </>
  );
};

// 11 ---------- The verdict on the real HONOR 400 Pro ----------
const Value = () => {
  const f = useCurrentFrame();
  const c = chapter("value");
  const v = at(68.46);
  const out = ramp(f, v - 6, 16);
  const word = at(68.86);
  return (
    <>
      <Backlight a={RED} b={VIOLET} />
      <Floor tint={RED} />
      <Screen
        from={c.from}
        start={130}
        w={4.05}
        position={[0, 0.95 + out * 0.2, -0.6 - out * 3.4]}
        rotation={[0, mix(-0.35, 0.05, ramp(f, c.from - 8, 30)), 0]}
      />
      <group position={[0, (1 - out) * -6, 0]}>
        <Phone
          kind="honor"
          position={[0, 1.1, 0.5]}
          rotation={[
            0.04,
            mix(-3.6, -0.32, ramp(f, v - 6, 30)) + Math.sin(f / 15) * 0.08,
            0.06,
          ]}
          scale={1.02}
        />
      </group>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[0, 1.1, 0.4]}
          rotation={[1.35 + i * 0.22, 0.2 + f * 0.02 * (i ? -1 : 1), 0]}
          scale={ramp(f, word, 20)}
        >
          <torusGeometry args={[1.95 + i * 0.22, 0.022, 10, 100]} />
          <meshBasicMaterial color={i ? LILAC : RED} />
        </mesh>
      ))}
      <Say
        k="value"
        from={word}
        size={1.15}
        position={[0, -1.25, 1.75]}
        depth={0.22}
        color={RED}
        side="#5b0713"
      />
      <Burst from={word + 2} position={[0, -1, 1.6]} power={3.4} />
    </>
  );
};

// 12 ---------- Spotlight on the guest ----------
const Thanks = () => {
  const f = useCurrentFrame();
  const c = chapter("thanks");
  const name = at(86.43);
  const on = ramp(f, c.from, 14);
  const bow = Math.sin(line(f, at(88.06), at(88.06) + 22) * Math.PI) * 0.38;
  const heart = pop(f, at(98.76), 9);
  const cone = useMemo(
    () => new THREE.CylinderGeometry(0.25, 1.9, 6.2, 60, 1, true),
    [],
  );
  return (
    <>
      <Backlight a={VIOLET} b={RED} />
      <Floor tint="#ffffff" />
      <mesh geometry={cone} position={[0, 1.1, -0.3]}>
        <meshBasicMaterial
          color="#cdbcff"
          transparent
          opacity={0.1 * on}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {[1.7, 1.3].map((r, i) => (
        <mesh key={r} position={[0, -1.93 + i * 0.22, -0.2]}>
          <cylinderGeometry args={[r, r + 0.06, 0.24, 72]} />
          <meshStandardMaterial
            color={i ? "#2a1650" : "#170c2e"}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>
      ))}
      <mesh position={[0, -1.58, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.32, 0.025, 10, 90]} />
        <meshBasicMaterial color={RED} />
      </mesh>
      <Figure
        body={1}
        position={[0, -1.57, -0.2]}
        rotation={[bow, Math.sin(f / 20) * 0.35, 0]}
        scale={1.15}
      />
      <Say
        k="bilal"
        from={name}
        size={1.55}
        position={[0, 2.25, 0.1]}
        depth={0.2}
        color={RED}
        side="#5b0713"
        glow={0.55}
      />
      {[-1, 1].map((k) => (
        <Heart
          key={k}
          scale={0.3 * heart}
          position={[k * 1.55, 0.5 + Math.sin(f / 11 + k) * 0.12, 0.5]}
          rotation={[0, k * -0.5, k * -0.2]}
        />
      ))}
      <Burst from={name + 2} position={[0, 2.2, 0.3]} power={3} n={34} />
      <Burst
        from={at(98.76)}
        position={[0, 0.6, 0.3]}
        power={2.6}
        color={LILAC}
      />
    </>
  );
};

// 13 ---------- The City of Roses ----------
const Roses = () => {
  const f = useCurrentFrame();
  const c = chapter("roses");
  const bloom = ramp(f, at(101.3), 46);
  const fly = Easing.in(Easing.quad)(line(f, c.to - 22, c.to + 8));
  const petal = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 14, 14);
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2;
      const v = p.getY(i) + 0.5;
      const w =
        Math.sin(Math.min(1, v * 1.08 + 0.06) * Math.PI * 0.78 + 0.2) * 0.72;
      const curl = v > 0.72 ? (v - 0.72) ** 2 * 4.4 : 0;
      p.setXYZ(
        i,
        u * w * 0.9,
        v * 1.15 - curl * 0.18,
        -(u * u) * 0.34 * w + curl * 0.75 + Math.sin(v * 2.6) * 0.12,
      );
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const petals = 34;
  return (
    <>
      <Backlight a={RED} b={VIOLET} />
      <Floor tint={RED} />
      <group position={[0, 1, 0]} rotation={[0.72, f * 0.012, 0]}>
        {Array.from({ length: petals }, (_, i) => {
          const k = i / petals;
          const a = i * 2.39996;
          const open = mix(0.06, 0.12 + k * 1.02, bloom);
          const s = 0.62 + k * 1.02;
          const out = fly * (3 + random(`p${i}`) * 5);
          return (
            <group key={i} rotation={[0, a, 0]}>
              <group
                position={[
                  0,
                  -0.5 - k * 0.22 + out * 0.5,
                  0.06 + k * 0.24 * bloom + out,
                ]}
                rotation={[
                  open + fly * 3 * random(`q${i}`),
                  0,
                  fly * 4 * random(`w${i}`),
                ]}
                scale={s}
              >
                <mesh geometry={petal}>
                  <meshStandardMaterial
                    color={new THREE.Color("#d4061f").lerp(
                      new THREE.Color("#5e0214"),
                      1 - k,
                    )}
                    emissive="#8a0418"
                    emissiveIntensity={0.3}
                    metalness={0.1}
                    roughness={0.42}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
      <Say
        k="roses"
        from={at(101.68)}
        size={0.55}
        position={[0, -1.35, 1.6]}
        depth={0.2}
        to={c.to - 14}
      />
      <Burst from={at(102.14)} position={[0, 1, 0.6]} power={3.4} />
    </>
  );
};

// 14 ---------- The logo, built from the red ribbon ----------
const px = (x: number, y: number): [number, number] => [
  ((x - 535) / 850) * 4.35,
  ((705 - y) / 850) * 4.35,
];
const LogoSet = () => {
  const f = useCurrentFrame() - talkFrames;
  const art = useTexture("testimony/logo-phones.png");
  const turn = interpolate(f, [4, 50], [-Math.PI * 1.5, 0], {
    ...clamp,
    easing: Easing.bezier(0.3, 0, 0.1, 1),
  });
  const far = interpolate(f, [0, 50], [5.2, 0], {
    ...clamp,
    easing: Easing.bezier(0.3, 0, 0.1, 1),
  });
  const hit = 50;
  const ring = inOut(line(f, 54, 84));
  const phones = ramp(f, 62, 26);
  const sweep = line(f, 96, 128);
  const ringGeo = useMemo(
    () => new THREE.TorusGeometry(2.14, 0.014, 10, 180, Math.PI * 2 * ring),
    [ring],
  );
  const wedge = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.65, 0.033);
    s.lineTo(0.65, -0.033);
    return new THREE.ShapeGeometry(s);
  }, []);
  const [sx, sy] = px(523, 681);
  const [mx, my] = px(539, 891);
  const [bx, by] = px(541, 955);
  return (
    <>
      <Halo
        size={9}
        color={RED}
        opacity={
          0.18 +
          0.5 * line(f, 20, hit) +
          (f > hit ? 0.5 * Math.exp(-(f - hit) / 9) : 0)
        }
        position={[sx, sy + 0.55, -2.4]}
      />
      <Halo
        size={[14, 7]}
        color={VIOLET}
        opacity={0.42}
        position={[0, 2.6, -5]}
      />
      <Floor tint={RED} y={-2.9} />
      <group
        position={[0, 0.75, 0]}
        rotation={[0, Math.sin(f / 38) * 0.07 * ring, 0]}
      >
        {art && phones > 0 ? (
          <mesh
            position={[px(535, 0)[0], px(0, 507)[1] - (1 - phones) * 0.9, -0.3]}
          >
            <planeGeometry args={[(470 / 850) * 4.35, (265 / 850) * 4.35]} />
            <meshBasicMaterial
              map={art}
              transparent
              opacity={phones}
              depthWrite={false}
              toneMapped={false}
              fog={false}
            />
          </mesh>
        ) : null}
        <Solid
          k="logo"
          size={(312 / 850) * 4.35}
          position={[sx, sy, far * 1.1]}
          rotation={[far * 0.06, turn, 0]}
          depth={0.2}
          color={RED}
          side="#8a0718"
          glow={0.5}
          metal={0.5}
          rough={0.28}
        />
        <mesh
          geometry={ringGeo}
          rotation={[0, 0, Math.PI / 2]}
          visible={ring > 0}
        >
          <meshBasicMaterial color={RED} />
        </mesh>
        {f > 66 ? (
          <Solid
            k="logo-master"
            size={0.285 * (0.8 + 0.2 * ramp(f, 66, 22))}
            position={[mx, my, mix(1.6, 0.05, ramp(f, 66, 20))]}
            depth={0.18}
            glow={0.4}
            side="#9a93ad"
            opacity={Math.min(1, ramp(f, 66, 12) + 0.01)}
          />
        ) : null}
        {f > 78 ? (
          <Solid
            k="logo-blida"
            size={0.14}
            position={[bx, by, 0.05]}
            depth={0.14}
            glow={0.5}
            side="#9a93ad"
            opacity={Math.min(1, ramp(f, 78, 14) + 0.01)}
          />
        ) : null}
        {[-1, 1].map((k) => (
          <mesh
            key={k}
            geometry={wedge}
            position={[bx + k * mix(0.9, 1.42, ramp(f, 80, 18)), by, 0.05]}
            rotation={[0, k > 0 ? Math.PI : 0, 0]}
            scale={[ramp(f, 80, 18), 1, 1]}
          >
            <meshBasicMaterial color={RED} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {/* Anamorphic flare crossing the mark. */}
        <Halo
          size={[5.5, 0.22]}
          color="#ffffff"
          opacity={Math.sin(sweep * Math.PI) * 0.9}
          position={[mix(-2, 2, sweep), sy + 0.25, 0.6]}
        />
        <Halo
          size={1.3}
          color="#ffd0d5"
          opacity={Math.sin(sweep * Math.PI) * 0.9}
          position={[mix(-2, 2, sweep), sy + 0.25, 0.6]}
        />
      </group>
      <Halo
        size={[16, 0.5]}
        color="#ff5566"
        opacity={f >= hit ? Math.exp(-(f - hit) / 8) : 0}
        position={[0, sy + 0.75, 0.8]}
      />
      <Burst
        from={talkFrames + hit}
        position={[sx, sy + 0.75, 0.3]}
        power={4.6}
        n={46}
      />
    </>
  );
};

export const SETS: Record<string, React.FC> = {
  hook: Hook,
  exchange: Exchange,
  owner: Owner,
  shop: Shop,
  opinion: Opinion,
  phones: Phones,
  advice: Advice,
  client: Client,
  eyes: Eyes,
  harrach: Harrach,
  value: Value,
  thanks: Thanks,
  roses: Roses,
  logo: LogoSet,
};
