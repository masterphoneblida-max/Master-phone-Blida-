import { useEffect, useMemo, useState } from "react";
import { useDelayRender } from "remotion";
import * as THREE from "three";

/** Big words printed on a surface, so they move, tilt and fall with it. */
export const useTextTexture = (
  lines: readonly {
    readonly text: string;
    readonly size: number;
    readonly y: number;
  }[],
  o: {
    readonly w: number;
    readonly h: number;
    readonly bg: string;
    readonly ink: string;
    readonly font: string;
  },
) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const key = JSON.stringify([lines, o]);
  useEffect(() => {
    const handle = delayRender("hook text");
    const [rows, p] = JSON.parse(key) as [typeof lines, typeof o];
    document.fonts
      .load(`700 100px ${p.font}`, rows.map((l) => l.text).join(" "))
      .then(() => {
        const c = document.createElement("canvas");
        c.width = p.w;
        c.height = p.h;
        const g = c.getContext("2d")!;
        g.fillStyle = p.bg;
        g.fillRect(0, 0, p.w, p.h);
        g.fillStyle = p.ink;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.direction = "rtl";
        for (const l of rows) {
          g.font = `700 ${l.size}px ${p.font}`;
          // Never wider than the surface, whatever the word.
          const fit = Math.min(1, (p.w * 0.92) / g.measureText(l.text).width);
          g.font = `700 ${l.size * fit}px ${p.font}`;
          g.fillText(l.text, p.w / 2, l.y);
        }
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex(t);
        requestAnimationFrame(() => continueRender(handle));
      })
      .catch(cancelRender);
    return () => continueRender(handle);
  }, [key, delayRender, continueRender, cancelRender]);
  return tex;
};

/** A cloth over something: says "hidden" without a word. Stands on y = 0. */
export const Veil: React.FC<{
  readonly w: number;
  readonly d: number;
  readonly h: number;
  /** 2 = round, 8 = boxy */
  readonly square?: number;
  readonly folds?: number;
  readonly seed?: number;
  readonly color: string;
  readonly position?: [number, number, number];
}> = ({ w, d, h, square = 5, folds = 11, seed = 0, color, position }) => {
  const geo = useMemo(() => {
    const A = 180;
    const V = 44;
    const p: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= V; j++) {
      const v = j / V;
      // The first rows close the top, the rest hang down.
      const cap = Math.min(1, v / 0.16);
      const hang = Math.max(0, (v - 0.16) / 0.84);
      for (let i = 0; i <= A; i++) {
        const a = (i / A) * Math.PI * 2;
        const x = Math.cos(a);
        const z = Math.sin(a);
        const k =
          (Math.abs(x) ** square + Math.abs(z) ** square) ** (-1 / square);
        const wave =
          Math.sin(a * folds + seed) * 0.6 +
          Math.sin(a * (folds * 1.7) + seed * 2.3) * 0.4;
        const r = Math.sin((cap * Math.PI) / 2);
        const out = hang ** 1.5 * (0.13 + wave * 0.085) + wave * 0.012 * cap;
        p.push(
          x * (k * (w / 2) * r + out),
          h * (1 - hang) -
            (1 - Math.cos((cap * Math.PI) / 2)) * 0.1 * (1 - hang),
          z * (k * (d / 2) * r + out),
        );
      }
    }
    for (let j = 0; j < V; j++)
      for (let i = 0; i < A; i++) {
        const q = j * (A + 1) + i;
        idx.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [w, d, h, square, folds, seed]);
  return (
    <mesh castShadow receiveShadow geometry={geo} position={position}>
      <meshStandardMaterial
        color={color}
        roughness={0.72}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
