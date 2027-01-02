import { Box, Mat, Plate, Rod, usePaint, type Look } from "../cinema360/props";
import type { V3 } from "../cinema360/rig";
import { roundRect } from "../cinema360/props";
import { useMemo } from "react";
import * as THREE from "three";

/** OnePlus Ace 5 as filmed. Every proportion is measured on a straightened frame (phone width = 1). Centre at 0, back towards +z. */
export const PW = 1;
export const PH = 2.12;
export const PT = 0.105;
/** Centre of the upper lens, relative to the phone. */
export const LENS: V3 = [-0.294, 0.91, PT / 2 + 0.06];

const TONES = {
  blue: {
    top: "#B3C3EA",
    low: "#9FAEDD",
    edge: "#A6B6DF",
    rim: "#C3D2EE",
    ink: "#8C9ACB",
    rib: 0,
  },
  gold: {
    top: "#E6DFD6",
    low: "#D2C7BA",
    edge: "#CFC6BB",
    rim: "#E9E4DC",
    ink: "#8E857B",
    rib: 1,
  },
  noir: {
    top: "#33373F",
    low: "#22252B",
    edge: "#3E434C",
    rim: "#5A606B",
    ink: "#767E8C",
    rib: 0,
  },
} as const;
export type Tone = keyof typeof TONES;

const LensEye: React.FC<{ readonly y: number }> = ({ y }) => (
  <group position={[0, y, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
    <Rod r={0.088} h={0.006} color="#1B1F27" metal={0.85} rough={0.3} />
    <Rod r={0.074} h={0.01} color="#090B10" metal={0.4} rough={0.2} />
    <Rod r={0.054} h={0.013} color="#141C33" metal={0.6} rough={0.15} />
    <Rod r={0.03} h={0.016} color="#04060C" metal={0.2} rough={0.08} coat={1} />
    <Rod r={0.02} h={0.018} color="#1B2B5C" metal={0.7} rough={0.1} />
  </group>
);

export const Ace: React.FC<{
  readonly tone?: Tone;
  readonly position?: V3;
  readonly rotation?: V3;
  readonly scale?: number;
  /** 0 closed, 1 all layers apart (schematic). */
  readonly open?: number;
  /** 0 to 1: the cooling plate lights up. */
  readonly cold?: number;
}> = ({ tone = "blue", position, rotation, scale = 1, open = 0, cold = 0 }) => {
  const c = TONES[tone];
  const map = usePaint(
    512,
    1086,
    (g) => {
      const l = g.createLinearGradient(0, 0, 90, 1086);
      l.addColorStop(0, c.top);
      l.addColorStop(1, c.low);
      g.fillStyle = l;
      g.fillRect(0, 0, 512, 1086);
      if (c.rib) {
        // fine vertical grooves that break along a diagonal, as on the real back
        for (let x = 0; x < 512; x += 7)
          for (const [off, a] of [
            [0, 0.1],
            [3, -0.3],
          ]) {
            g.fillStyle =
              a > 0 ? `rgba(70,62,54,${a})` : `rgba(255,255,255,${-a})`;
            g.fillRect(x + off, 0, 3, 1086);
          }
        for (const [x0, a] of [
          [120, 0.28],
          [330, 0.2],
        ]) {
          const s = g.createLinearGradient(x0, 0, x0 + 190, 120);
          s.addColorStop(0, "rgba(255,255,255,0)");
          s.addColorStop(0.5, `rgba(255,255,255,${a})`);
          s.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = s;
          g.fillRect(0, 0, 512, 1086);
        }
      }
      // logo: square with an open corner, a 1 and a plus
      const k = 512 / 700;
      g.scale(k, k);
      g.strokeStyle = g.fillStyle = c.ink;
      g.globalAlpha = 0.75;
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(352, 697);
      g.lineTo(308, 697);
      g.lineTo(308, 791);
      g.lineTo(399, 791);
      g.lineTo(399, 742);
      g.stroke();
      g.fillRect(394, 672, 11, 46);
      g.fillRect(376, 690, 46, 11);
      g.font = "900 62px MasterRubik";
      g.textAlign = "center";
      g.fillText("1", 353, 766);
    },
    tone,
  );
  const back = useMemo(() => {
    const geo = new THREE.ShapeGeometry(
      roundRect(PW - 0.03, PH - 0.03, 0.1) as THREE.Shape,
      16,
    );
    const p = geo.getAttribute("position");
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i) / PW + 0.5;
      uv[i * 2 + 1] = p.getY(i) / PH + 0.5;
    }
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return geo;
  }, []);
  const body: Look = { color: c.edge, metal: 0.55, rough: 0.34 };
  const thin = open > 0.001;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[0, 0, open * 0.95]}>
        <Plate
          w={PW}
          h={PH}
          r={0.115}
          d={thin ? 0.04 : PT}
          bevel={0.014}
          position={[0, 0, thin ? PT / 2 - 0.02 : 0]}
          {...body}
        />
        <mesh geometry={back} position={[0, 0, PT / 2 + 0.0015]} receiveShadow>
          <meshPhysicalMaterial
            map={map}
            metalness={0.15}
            roughness={0.36}
            clearcoat={0.35}
            clearcoatRoughness={0.3}
          />
        </mesh>
        <group position={[-0.294, 0.71, PT / 2]}>
          <Plate
            w={0.275}
            h={0.68}
            r={0.1375}
            d={0.07}
            bevel={0.014}
            position={[0, 0, 0.02]}
            color={c.rim}
            metal={0.5}
            rough={0.3}
          />
          <Plate
            w={0.222}
            h={0.627}
            r={0.111}
            d={0.02}
            bevel={0.004}
            position={[0, 0, 0.05]}
            color="#0A0C11"
            metal={0.2}
            rough={0.08}
            coat={1}
          />
          <group position={[0, 0, 0.06]}>
            <LensEye y={0.2} />
            <LensEye y={-0.015} />
            {[0.2, -0.015, -0.21].flatMap((y) =>
              [0.5, 2.2, 3.5, 5.4].map((a) => (
                <mesh
                  key={`${y}${a}`}
                  position={[0, y, 0.0015]}
                  rotation={[0, 0, a + y * 3]}
                >
                  <ringGeometry args={[0.082, 0.105, 8, 1, 0, 0.42]} />
                  <Mat color="#232830" metal={0.7} rough={0.4} />
                </mesh>
              )),
            )}
            <mesh position={[0, -0.21, 0.003]}>
              <circleGeometry args={[0.037, 32]} />
              <Mat color="#E4E8EA" rough={0.3} glow={0.15} />
            </mesh>
          </group>
        </group>
        <Box
          size={[0.014, 0.2, 0.03]}
          position={[-PW / 2 - 0.004, 0.28, 0]}
          {...body}
        />
      </group>
      {thin ? (
        <>
          <group position={[0, 0, open * 0.3]}>
            <Plate
              w={0.82}
              h={1.5}
              r={0.12}
              d={0.035}
              position={[0, 0.05, 0]}
              color="#D98A52"
              metal={0.85}
              rough={0.3}
              glow={0.08}
            />
            {[-0.24, 0, 0.24].map((x) => (
              <Plate
                key={x}
                w={0.16}
                h={1.3}
                r={0.08}
                d={0.02}
                position={[x, 0.05, 0.024]}
                color={cold > 0.5 ? "#9FDCE6" : "#F0B184"}
                metal={0.5}
                rough={0.25}
                glow={cold * 0.45}
              />
            ))}
          </group>
          <group position={[0, 0, -open * 0.3]}>
            <Plate
              w={0.9}
              h={2}
              r={0.09}
              d={0.03}
              color="#3D6F78"
              metal={0.3}
              rough={0.5}
            />
            <Plate
              w={0.34}
              h={0.34}
              r={0.04}
              d={0.05}
              position={[0.05, 0.42, 0.03]}
              color="#39424E"
              metal={0.7}
              rough={0.3}
            />
            <Plate
              w={0.74}
              h={0.92}
              r={0.05}
              d={0.05}
              position={[0, -0.42, 0.02]}
              color="#56616F"
              metal={0.2}
              rough={0.5}
            />
            {[0, 1, 2, 3, 4].map((i) => (
              <Plate
                key={i}
                w={0.13}
                h={0.09}
                r={0.015}
                d={0.03}
                position={[-0.33 + (i % 2) * 0.66, 0.85 - i * 0.16, 0.03]}
                color="#8E99A6"
                metal={0.6}
                rough={0.35}
              />
            ))}
          </group>
        </>
      ) : null}
      <group position={[0, 0, -open * 0.9]}>
        <Plate
          w={PW - 0.02}
          h={PH - 0.02}
          r={0.105}
          d={0.02}
          bevel={0.006}
          position={[0, 0, -PT / 2 + 0.006]}
          color="#0E131C"
          metal={0.1}
          rough={0.1}
          coat={1}
        />
      </group>
    </group>
  );
};
