import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import * as THREE from "three";
import { CAIRO } from "../fonts";
import { cameraAt } from "./camera";
import { clamp, INK, LILAC, line, ramp, RED, Rig, Studio } from "./kit3d";
import { SETS } from "./sets";
import { pages, STOPS, STRONG, talkFrames } from "./timeline";

/** The red ribbon that leads the camera from set to set and becomes the S. */
const SEGMENTS = 1500;
const Ribbon: React.FC = () => {
  const f = useCurrentFrame();
  const { tube, knots } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const at: number[] = [];
    STOPS.forEach((s, i) => {
      const [x, y, z] = s.pos;
      const k = i % 2 ? -1 : 1;
      if (s.id === "logo") {
        pts.push(new THREE.Vector3(x - 3.2, y - 1.4, z - 1.2));
        at.push(pts.length);
        pts.push(new THREE.Vector3(x - 0.3, y + 0.85, z - 0.25));
        return;
      }
      pts.push(new THREE.Vector3(x - 3.6 * k, y + 2.2, z - 2.6));
      at.push(pts.length);
      pts.push(new THREE.Vector3(x + 0.6 * k, y + 3.1, z - 3.2));
      pts.push(new THREE.Vector3(x + 3.3 * k, y - 0.7, z - 2));
    });
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    // Even steps per control point, so progress can follow the story.
    curve.getPointAt = curve.getPoint;
    curve.getTangentAt = curve.getTangent;
    return {
      tube: new THREE.TubeGeometry(curve, SEGMENTS, 0.055, 8),
      knots: at.map((n) => n / (pts.length - 1)),
    };
  }, []);
  const p = interpolate(
    f,
    STOPS.flatMap((s, i) => (i ? [s.from - 12, s.from + 14] : [-8, 16])),
    knots.flatMap((k, i) => (i ? [knots[i - 1] + 0.012, k] : [0, k])),
    clamp,
  );
  const gone = line(f, talkFrames + 34, talkFrames + 50);
  useLayoutEffect(() => {
    const first = Math.floor(SEGMENTS * Math.max(0, p - 0.16 + gone * 0.16));
    const last = Math.floor(SEGMENTS * p);
    tube.setDrawRange(first * 48, Math.max(0, last - first) * 48);
  }, [tube, p, gone]);
  return (
    <mesh geometry={tube} frustumCulled={false}>
      <meshStandardMaterial
        color={RED}
        emissive={RED}
        emissiveIntensity={0.75}
        metalness={0.6}
        roughness={0.2}
        fog={false}
      />
    </mesh>
  );
};

/** Dust in the air: near and far specks give every move parallax. */
const Dust: React.FC = () => {
  const v = cameraAt(useCurrentFrame());
  const f = useCurrentFrame();
  const specks = useMemo(
    () =>
      Array.from({ length: 110 }, (_, i) => [
        random(`x${i}`) * 14,
        random(`y${i}`) * 20,
        random(`z${i}`) * 18,
        0.008 + random(`s${i}`) ** 3 * 0.03,
      ]),
    [],
  );
  const wrap = (n: number, m: number) => ((n % m) + m) % m;
  return (
    <>
      {specks.map(([x, y, z, r], i) => (
        <mesh
          key={i}
          scale={r}
          position={[
            v.x - 7 + wrap(x - v.x + Math.sin(f / 50 + i) * 0.2, 14),
            v.y - 10 + wrap(y - v.y + f * 0.006, 20),
            v.z - 20 + wrap(z - v.z, 18),
          ]}
        >
          <sphereGeometry args={[1, 6, 5]} />
          <meshBasicMaterial color={i % 4 ? LILAC : RED} />
        </mesh>
      ))}
    </>
  );
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const v = cameraAt(f);
  const blur = v.blurX > 0.4 || v.blurY > 0.4 || v.blurZ > 0.4;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="speed" x="-6%" y="-6%" width="112%" height="112%">
          <feGaussianBlur
            stdDeviation={`${v.blurX + v.blurZ} ${v.blurY + v.blurZ}`}
          />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: blur ? "url(#speed)" : undefined }}>
        <ThreeCanvas
          width={1080}
          height={1920}
          dpr={1}
          gl={{
            antialias: true,
            toneMapping: THREE.NeutralToneMapping,
            toneMappingExposure: 0.95,
          }}
          camera={{ fov: 50, near: 0.1, far: 60 }}
        >
          <color attach="background" args={["#0B0618"]} />
          <Studio />
          <Rig />
          <ambientLight intensity={0.55} />
          <directionalLight
            position={[2, 5, 6]}
            intensity={1.7}
            color="#fff4f0"
          />
          <Ribbon />
          <Dust />
          {STOPS.map((s, i) => {
            const end = STOPS[i + 1]?.from ?? 1e6;
            if (f < s.from - 11 || f > end + 7) return null;
            const Set = SETS[s.id];
            return (
              <group key={s.id} position={[s.pos[0], s.pos[1], s.pos[2]]}>
                <Set />
              </group>
            );
          })}
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Word-by-word captions: each word lands when it is heard. */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const page = pages.find((p) => f >= p.from && f < p.to);
  if (!page) return null;
  const chars = page.words.reduce((n, w) => n + w.text.length + 1, 0);
  const size = chars <= 12 ? 104 : chars <= 18 ? 88 : chars <= 24 ? 74 : 64;
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: 1452,
        height: 190,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: size * 0.3,
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.35,
        whiteSpace: "nowrap",
        perspective: 900,
      }}
    >
      {page.words.map((w) => {
        const t = f - w.from;
        const strong = STRONG.has(w.text);
        const p = interpolate(t, [-1, 5], [0, 1], {
          ...clamp,
          easing: Easing.bezier(0.2, 1.5, 0.4, 1),
        });
        const bar = ramp(t, 1, 10);
        return (
          <span
            key={w.from + w.text}
            style={{
              position: "relative",
              display: "inline-block",
              color: strong ? "#FF4457" : "white",
              opacity: t >= -1 ? 1 : 0,
              textShadow: "0 4px 22px #000, 0 2px 6px #000, 0 0 60px #000",
              transformOrigin: "50% 100%",
              transform: `translateY(${(1 - p) * 46}px) rotateX(${(1 - p) * -70}deg) scale(${0.8 + 0.2 * p})`,
            }}
          >
            {w.text}
            {strong ? (
              <span
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: size * 0.02,
                  height: 9,
                  borderRadius: 9,
                  width: `${bar * 100}%`,
                  background: `linear-gradient(90deg, ${LILAC}, ${RED})`,
                  boxShadow: `0 0 24px ${RED}`,
                }}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
};

const TAGLINE = [
  ["الناس ما تعرفناش بالإشهار", "white"],
  ["تعرفنا بالخدمة", "#FF2A3C"],
] as const;
const Tagline: React.FC = () => {
  const f = useCurrentFrame() - talkFrames;
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1440,
        textAlign: "center",
        fontFamily: CAIRO,
        fontWeight: 900,
      }}
    >
      {TAGLINE.map(([text, color], i) => (
        <div
          key={text}
          style={{
            height: i ? 150 : 110,
            overflow: "hidden",
            fontSize: i ? 96 : 66,
            lineHeight: i ? "150px" : "110px",
            color,
          }}
        >
          <div
            style={{
              translate: `0px ${(1 - ramp(f, 100 + i * 16, 18)) * 155}px`,
              textShadow: i ? "0 0 50px #FF1F3599" : undefined,
            }}
          >
            {text}
          </div>
        </div>
      ))}
    </div>
  );
};

export const Testimony: React.FC = () => {
  const f = useCurrentFrame();
  const fade = line(f, talkFrames + 210, talkFrames + 224);
  const logo = f >= talkFrames - 11;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <World />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 62% at 50% 46%, transparent 55%, ${INK}c0 115%)`,
        }}
      />
      {logo ? <Tagline /> : <Captions />}
      <AbsoluteFill style={{ background: INK, opacity: fade * 0.9 }} />
      <Audio src={staticFile("testimony/voice.wav")} volume={0.86} />
      <Audio src={staticFile("testimony/fx.wav")} volume={0.86} />
    </AbsoluteFill>
  );
};
