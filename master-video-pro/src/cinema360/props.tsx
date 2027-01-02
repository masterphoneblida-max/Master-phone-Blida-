import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { staticFile, useDelayRender } from "remotion";
import * as THREE from "three";
import poses from "./hand.json";
import type { V3 } from "./rig";

export type Look = {
  readonly color: string;
  readonly side?: string;
  readonly metal?: number;
  readonly rough?: number;
  readonly glow?: number;
  readonly opacity?: number;
  readonly coat?: number;
};
/** One material for everything: matte chalk, lacquer, metal or clear glass. */
export const Mat: React.FC<Look & { readonly attach?: string }> = ({
  color,
  metal = 0,
  rough = 0.45,
  glow = 0,
  opacity = 1,
  coat = 0,
  attach = "material",
}) =>
  coat > 0 ? (
    <meshPhysicalMaterial
      attach={attach}
      color={color}
      metalness={metal}
      roughness={rough}
      emissive={color}
      emissiveIntensity={glow}
      transparent={opacity < 1}
      opacity={opacity}
      depthWrite={opacity >= 1}
      clearcoat={coat}
      clearcoatRoughness={0.06}
    />
  ) : (
    <meshStandardMaterial
      attach={attach}
      color={color}
      metalness={metal}
      roughness={rough}
      emissive={color}
      emissiveIntensity={glow}
      transparent={opacity < 1}
      opacity={opacity}
      depthWrite={opacity >= 1}
    />
  );

export type Outlines = Record<
  string,
  {
    readonly w: number;
    readonly h: number;
    /** Centre of the word above its line, to set several words on one line. */
    readonly y?: number;
    readonly s: { readonly o: number[][]; readonly h: number[][][] }[];
  }
>;
type Place = {
  readonly position?: V3;
  readonly rotation?: V3;
  readonly scale?: number | V3;
};

export const toShapes = (w: Outlines[string]) =>
  w.s.map((s) => {
    const path = (p: number[][]) => p.map(([x, y]) => new THREE.Vector2(x, y));
    const shape = new THREE.Shape(path(s.o));
    shape.holes.push(...s.h.map((h) => new THREE.Path(path(h))));
    return shape;
  });

/** A word as an object. Stands on y = 0, `size` is the em height. */
export const makeWord = (shapes: Outlines) => {
  const Word: React.FC<
    Look &
      Place & {
        readonly k: string;
        readonly size: number;
        readonly depth?: number;
        readonly centre?: boolean;
      }
  > = ({
    k,
    size,
    depth = 0.22,
    centre = false,
    position,
    rotation,
    scale = 1,
    ...look
  }) => {
    const geo = useMemo(
      () =>
        new THREE.ExtrudeGeometry(toShapes(shapes[k]), {
          depth,
          bevelSize: 0.012,
          bevelThickness: 0.022,
          bevelSegments: 3,
          curveSegments: 1,
        }).translate(0, centre ? 0 : shapes[k].h / 2, -depth / 2),
      [k, depth, centre],
    );
    return (
      <group position={position} rotation={rotation} scale={scale}>
        <mesh castShadow receiveShadow geometry={geo} scale={size}>
          <Mat {...look} attach="material-0" />
          <Mat {...look} color={look.side ?? look.color} attach="material-1" />
        </mesh>
      </group>
    );
  };
  return Word;
};

export const Box: React.FC<
  Look & Place & { readonly size: V3; readonly children?: React.ReactNode }
> = ({ size, position, rotation, scale, children, ...look }) => (
  <mesh
    castShadow
    receiveShadow
    position={position}
    rotation={rotation}
    scale={scale}
  >
    <boxGeometry args={size} />
    <Mat {...look} />
    {children}
  </mesh>
);
export const Ball: React.FC<Look & Place & { readonly r: number }> = ({
  r,
  position,
  rotation,
  scale,
  ...look
}) => (
  <mesh
    castShadow={(look.opacity ?? 1) > 0.7}
    position={position}
    rotation={rotation}
    scale={scale}
  >
    <sphereGeometry args={[r, 32, 20]} />
    <Mat {...look} />
  </mesh>
);
export const Rod: React.FC<
  Look &
    Place & { readonly r: number; readonly h: number; readonly top?: number }
> = ({ r, h, top = r, position, rotation, scale, ...look }) => (
  <mesh
    castShadow
    receiveShadow
    position={position}
    rotation={rotation}
    scale={scale}
  >
    <cylinderGeometry args={[top, r, h, 40]} />
    <Mat {...look} />
  </mesh>
);

/** Rounded rectangle; with r = w / 2 it is the pill that runs through the identity. */
export const roundRect = (w: number, h: number, r: number, hole = false) => {
  const s = hole ? new THREE.Path() : new THREE.Shape();
  const [x, y] = [w / 2, h / 2];
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
export const Plate: React.FC<
  Look &
    Place & {
      readonly w: number;
      readonly h: number;
      readonly d: number;
      readonly r: number;
      readonly bevel?: number;
      /** Turns the plate into a frame of this thickness. */
      readonly frame?: number;
    }
> = ({
  w,
  h,
  d,
  r,
  bevel = 0.015,
  frame = 0,
  position,
  rotation,
  scale,
  ...look
}) => {
  const geo = useMemo(() => {
    const b = Math.min(bevel, d / 2.01);
    const s = roundRect(
      w - 2 * b,
      h - 2 * b,
      Math.max(0.001, r - b),
    ) as THREE.Shape;
    if (frame)
      s.holes.push(
        roundRect(
          w - 2 * frame + 2 * b,
          h - 2 * frame + 2 * b,
          Math.max(0.001, r - frame + b),
          true,
        ) as THREE.Path,
      );
    return new THREE.ExtrudeGeometry(s, {
      depth: d - 2 * b,
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: 4,
      curveSegments: 20,
    }).translate(0, 0, -d / 2 + b);
  }, [w, h, d, r, bevel, frame]);
  return (
    <mesh
      castShadow
      receiveShadow
      geometry={geo}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      <Mat {...look} />
    </mesh>
  );
};

let bytes: Promise<ArrayBuffer> | null = null;
/** The studio hand: fingers up along y, palm towards +z. `grip` 0 open, 1 closed. */
export const Hand: React.FC<
  Look & Place & { readonly grip: number; readonly cuff?: Look }
> = ({ grip, cuff, position, rotation, scale, ...look }) => {
  const [geos, setGeos] = useState<THREE.BufferGeometry[] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const handle = delayRender("hand");
    bytes ??= fetch(staticFile("cinema360/hand.bin")).then((r) =>
      r.arrayBuffer(),
    );
    bytes
      .then((b) => {
        setGeos(
          poses.map((p) => {
            const g = new THREE.BufferGeometry();
            const q = new Int16Array(b, p.at, p.v * 3);
            g.setAttribute(
              "position",
              new THREE.BufferAttribute(
                Float32Array.from(q, (n) => n / 8000),
                3,
              ),
            );
            const pad = Math.ceil((p.v * 6) / 4) * 4;
            g.setAttribute(
              "normal",
              new THREE.BufferAttribute(
                Float32Array.from(
                  new Int16Array(b, p.at + pad, p.v * 3),
                  (n) => n / 32000,
                ),
                3,
              ),
            );
            g.setIndex(
              new THREE.BufferAttribute(
                new Uint16Array(b, p.at + pad * 2, p.i),
                1,
              ),
            );
            return g;
          }),
        );
        requestAnimationFrame(() => continueRender(handle));
      })
      .catch(cancelRender);
    return () => continueRender(handle);
  }, [delayRender, continueRender, cancelRender]);
  const i = Math.round(Math.min(1, Math.max(0, grip)) * 6);
  return geos ? (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow receiveShadow geometry={geos[i]}>
        <Mat {...look} />
      </mesh>
      {cuff ? (
        <>
          <Rod r={0.37} h={0.34} position={[0, -1.22, -0.02]} {...cuff} />
          <Rod
            r={0.5}
            top={0.44}
            h={2.4}
            position={[0, -2.55, -0.02]}
            {...look}
            rough={0.8}
            coat={0}
          />
        </>
      ) : null}
    </group>
  ) : null;
};

/** A picture or one frame of a clip on a surface. */
export const useImage = (path: string) => {
  const [tex, setTex] = useState<{ path: string; t: THREE.Texture } | null>(
    null,
  );
  const invalidate = useThree((s) => s.invalidate);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const handle = delayRender(path);
    new THREE.TextureLoader()
      .loadAsync(staticFile(path))
      .then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex((old) => {
          old?.t.dispose();
          return { path, t };
        });
        requestAnimationFrame(() => {
          invalidate();
          continueRender(handle);
        });
      })
      .catch(cancelRender);
    return () => continueRender(handle);
  }, [path, delayRender, continueRender, cancelRender, invalidate]);
  return tex?.t ?? null;
};
/** Paints a texture once. */
export const usePaint = (
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
  key: string,
) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, key]);
