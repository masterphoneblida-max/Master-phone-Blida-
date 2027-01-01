import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import * as THREE from "three";
import { cameraAt } from "./camera";
import shapes from "./shapes.json";
import { FPS } from "./timeline";

export const INK = "#05030B";
export const VIOLET = "#6D28D9";
export const LILAC = "#B794FF";
export const RED = "#FF1F35";
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const pop = (f: number, from: number, damping = 12) =>
  f < from
    ? 0
    : spring({ frame: f - from, fps: FPS, config: { damping, mass: 0.6 } });
export const ramp = (f: number, from: number, len = 14) =>
  interpolate(f, [from, from + len], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
export const line = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], clamp);

type V3 = [number, number, number];
type Outline = { o: number[][]; h: number[][][] };
type ShapeKey = keyof typeof shapes;

// ---------- Studio light: soft boxes baked into an environment map ----------
export const Studio: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#1b1236");
    const box = (c: string, k: number, p: V3, s: [number, number]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(...s),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(c).multiplyScalar(k),
          side: THREE.DoubleSide,
        }),
      );
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    box("#ffffff", 9, [0, 7, 3], [7, 2.4]);
    box("#ffffff", 5, [-7, 2, 4], [1.6, 7]);
    box("#8b5cf6", 9, [7, 1, 2], [2.4, 8]);
    box("#ff2038", 8, [-6, -2, -4], [3, 7]);
    box("#6d28d9", 5, [0, -6, 4], [9, 3]);
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(room, 0.03);
    scene.environment = env.texture;
    scene.environmentIntensity = 1.7;
    scene.fog = new THREE.Fog(INK, 11, 27);
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

export const Rig: React.FC = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const v = cameraAt(useCurrentFrame());
  camera.position.set(v.x, v.y, v.z);
  camera.rotation.set(v.rx, v.ry, v.rz, "YXZ");
  camera.fov = v.fov;
  camera.updateProjectionMatrix();
  return null;
};

// ---------- Geometry ----------
const toShapes = (list: Outline[]) =>
  list.map((s) => {
    const shape = new THREE.Shape(s.o.map(([x, y]) => new THREE.Vector2(x, y)));
    shape.holes.push(
      ...s.h.map(
        (h) => new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))),
      ),
    );
    return shape;
  });

/** Extruded lettering (or the logo), with its own face and side materials. */
export const Solid: React.FC<{
  readonly k: ShapeKey;
  readonly size: number;
  readonly depth?: number;
  readonly color?: string;
  readonly side?: string;
  readonly glow?: number;
  readonly metal?: number;
  readonly rough?: number;
  readonly position?: V3;
  readonly rotation?: V3;
  readonly scale?: number;
  readonly opacity?: number;
}> = ({
  k,
  size,
  depth = 0.16,
  color = "#ffffff",
  side = VIOLET,
  glow = 0.35,
  metal = 0.2,
  rough = 0.3,
  position,
  rotation,
  scale = 1,
  opacity = 1,
}) => {
  const geo = useMemo(
    () =>
      new THREE.ExtrudeGeometry(toShapes(shapes[k].s as Outline[]), {
        depth,
        bevelEnabled: true,
        bevelSize: 0.008,
        bevelThickness: 0.016,
        bevelSegments: 2,
        curveSegments: 1,
      }).translate(0, 0, -depth / 2),
    [k, depth],
  );
  if (scale <= 0.001 || opacity <= 0.001) return null;
  // Reds keep their depth under the white key light.
  const face = color === RED ? "#D9081F" : color;
  return (
    <mesh
      geometry={geo}
      position={position}
      rotation={rotation}
      scale={size * scale}
    >
      <meshStandardMaterial
        attach="material-0"
        color={face}
        emissive={face}
        emissiveIntensity={glow}
        metalness={metal}
        roughness={rough}
        transparent={opacity < 1}
        opacity={opacity}
      />
      <meshStandardMaterial
        attach="material-1"
        color={side}
        emissive={side}
        emissiveIntensity={0.18}
        metalness={0.7}
        roughness={0.25}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
};

/** A word that swings up into place when it is spoken. */
export const Say: React.FC<
  Omit<React.ComponentProps<typeof Solid>, "scale" | "rotation"> & {
    readonly from: number;
    readonly to?: number;
    readonly tilt?: number;
  }
> = ({ from, to = 1e6, tilt = 0, position = [0, 0, 0], ...rest }) => {
  const f = useCurrentFrame();
  const p = pop(f, from, 11);
  const leave = ramp(f, to, 8);
  if (f < from || leave >= 0.99) return null;
  return (
    <Solid
      {...rest}
      position={[position[0], position[1] - (1 - p) * 0.7, position[2] + leave]}
      rotation={[(1 - p) * -1.3, Math.sin(f / 19) * 0.1 + tilt, 0]}
      scale={(0.55 + 0.45 * p) * (1 - leave)}
    />
  );
};

export const rounded = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};

export const Slab: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly r?: number;
  readonly d?: number;
  readonly color: string;
  readonly glow?: number;
  readonly metal?: number;
  readonly rough?: number;
  readonly position?: V3;
  readonly rotation?: V3;
  readonly opacity?: number;
}> = ({
  w,
  h,
  r = 0.2,
  d = 0.12,
  color,
  glow = 0,
  metal = 0.5,
  rough = 0.3,
  position,
  rotation,
  opacity = 1,
}) => {
  const geo = useMemo(
    () =>
      new THREE.ExtrudeGeometry(rounded(w, h, r), {
        depth: d,
        bevelSize: 0.02,
        bevelThickness: 0.02,
        bevelSegments: 2,
        curveSegments: 10,
      }).translate(0, 0, -d / 2),
    [w, h, r, d],
  );
  return (
    <mesh geometry={geo} position={position} rotation={rotation}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={glow}
        metalness={metal}
        roughness={rough}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
};

// ---------- Textures ----------
const cache = new Map<string, Promise<THREE.Texture>>();
const loadTexture = (file: string) => {
  const known = cache.get(file);
  if (known) return known;
  const p = new THREE.TextureLoader().loadAsync(staticFile(file)).then((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
  cache.set(file, p);
  return p;
};
export const useTexture = (file: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender(`Loading ${file}`));
  useEffect(() => {
    loadTexture(file)
      .then((t) => {
        setTex(t);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [file, handle]);
  return tex;
};

let halo: THREE.CanvasTexture | null = null;
const haloTexture = () => {
  if (halo) return halo;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.25, "rgba(255,255,255,0.42)");
  r.addColorStop(0.6, "rgba(255,255,255,0.09)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  halo = new THREE.CanvasTexture(c);
  return halo;
};
/** Additive light bloom; also used as a cheap volumetric glow. */
export const Halo: React.FC<{
  readonly size: number | [number, number];
  readonly color: string;
  readonly opacity?: number;
  readonly position?: V3;
  readonly rotation?: V3;
}> = ({ size, color, opacity = 1, position, rotation }) => {
  const [w, h] = typeof size === "number" ? [size, size] : size;
  if (opacity <= 0.002) return null;
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        map={haloTexture()}
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  );
};

// ---------- The two real phones, textured with their own backs ----------
const PW = 1.52;
const PH = 3.2;
const INSET = 0.022;
// Camera islands, traced from the photos (fractions of the phone back).
const ISLAND = {
  honor: [
    [0.088, 0.16],
    [0.09, 0.07],
    [0.14, 0.018],
    [0.25, 0.012],
    [0.36, 0.02],
    [0.47, 0.05],
    [0.56, 0.085],
    [0.617, 0.13],
    [0.62, 0.2],
    [0.615, 0.25],
    [0.56, 0.295],
    [0.46, 0.335],
    [0.33, 0.363],
    [0.22, 0.365],
    [0.135, 0.345],
    [0.095, 0.3],
    [0.086, 0.23],
  ],
  oneplus: [
    [0.02, 0.15],
    [0.02, 0.07],
    [0.05, 0.028],
    [0.14, 0.014],
    [0.27, 0.012],
    [0.4, 0.014],
    [0.48, 0.03],
    [0.508, 0.075],
    [0.512, 0.15],
    [0.508, 0.22],
    [0.475, 0.262],
    [0.38, 0.278],
    [0.25, 0.277],
    [0.13, 0.272],
    [0.05, 0.248],
    [0.022, 0.21],
  ],
} as const;
const BODY = { honor: "#AEB6B4", oneplus: "#8FA0DC" } as const;
export type PhoneKind = keyof typeof ISLAND;

const photoUV = (g: THREE.BufferGeometry) => {
  const p = g.getAttribute("position");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / PW + 0.5;
    const v = p.getY(i) / PH + 0.5;
    uv[i * 2] = INSET + u * (1 - 2 * INSET);
    uv[i * 2 + 1] = INSET / 2 + v * (1 - INSET);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};

export const Phone: React.FC<{
  readonly kind: PhoneKind;
  readonly position?: V3;
  readonly rotation?: V3;
  readonly scale?: number;
  readonly light?: number;
}> = ({ kind, position, rotation, scale = 1, light = 0.62 }) => {
  const map = useTexture(`testimony/${kind}.png`);
  const { body, back, glass, island } = useMemo(() => {
    const r = 0.2;
    const outline = rounded(PW, PH, r);
    const d = 0.13;
    const pts = ISLAND[kind].map(
      ([x, y]) =>
        new THREE.Vector2(
          ((x - INSET) / (1 - 2 * INSET) - 0.5) * PW,
          (0.5 - (y - INSET / 2) / (1 - INSET)) * PH,
        ),
    );
    const curve = new THREE.SplineCurve([...pts, pts[0]]);
    return {
      body: new THREE.ExtrudeGeometry(outline, {
        depth: d,
        bevelSize: 0.018,
        bevelThickness: 0.03,
        bevelSegments: 4,
        curveSegments: 14,
      }).translate(0, 0, -d / 2),
      back: photoUV(new THREE.ShapeGeometry(outline, 14)).translate(
        0,
        0,
        d / 2 + 0.032,
      ),
      glass: new THREE.ShapeGeometry(rounded(PW - 0.05, PH - 0.05, r), 12)
        .rotateY(Math.PI)
        .translate(0, 0, -d / 2 - 0.032),
      island: photoUV(
        new THREE.ExtrudeGeometry(new THREE.Shape(curve.getPoints(90)), {
          depth: 0.05,
          bevelSize: 0.012,
          bevelThickness: 0.018,
          bevelSegments: 2,
        }),
      ).translate(0, 0, d / 2 + 0.03),
    };
  }, [kind]);
  if (!map) return null;
  const photo = (
    <meshStandardMaterial
      map={map}
      emissiveMap={map}
      emissive="#ffffff"
      emissiveIntensity={light}
      metalness={0}
      roughness={0.42}
      envMapIntensity={0.12}
      color="#6f6f6f"
    />
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={body}>
        <meshStandardMaterial
          color={BODY[kind]}
          metalness={0.9}
          roughness={0.24}
        />
      </mesh>
      <mesh geometry={back}>{photo}</mesh>
      <mesh geometry={island}>{photo}</mesh>
      <mesh geometry={glass}>
        <meshStandardMaterial
          color="#05040a"
          metalness={0.6}
          roughness={0.12}
        />
      </mesh>
    </group>
  );
};

/** The commenter's figure: a head-coin that stands up as a person. */
export const Figure: React.FC<{
  readonly body: number;
  readonly position: V3;
  readonly rotation?: V3;
  readonly scale?: number;
}> = ({ body, position, rotation, scale = 1 }) => {
  const torso = useMemo(() => {
    const pts = [
      [0, 0],
      [0.52, 0],
      [0.54, 0.08],
      [0.4, 0.34],
      [0.27, 0.8],
      [0.24, 0.98],
      [0.3, 1.06],
      [0, 1.1],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh
        geometry={torso}
        visible={body > 0.01}
        scale={[1, Math.max(0.001, body), 1]}
      >
        <meshStandardMaterial
          color={VIOLET}
          metalness={0.55}
          roughness={0.24}
          emissive={VIOLET}
          emissiveIntensity={0.25}
        />
      </mesh>
      <group position={[0, 1.1 * body + 0.5, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.16, 56]} />
          <meshStandardMaterial
            color={RED}
            metalness={0.5}
            roughness={0.25}
            emissive={RED}
            emissiveIntensity={0.3}
          />
        </mesh>
        <Solid
          k="B"
          size={0.72}
          position={[0, 0, 0.1]}
          depth={0.08}
          glow={0.6}
        />
      </group>
    </group>
  );
};

export const Heart: React.FC<{
  readonly scale: number;
  readonly position?: V3;
  readonly rotation?: V3;
}> = ({ scale, position, rotation }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.95);
    s.bezierCurveTo(-0.35, -0.6, -1.1, -0.15, -1.1, 0.42);
    s.bezierCurveTo(-1.1, 0.95, -0.35, 1.15, 0, 0.55);
    s.bezierCurveTo(0.35, 1.15, 1.1, 0.95, 1.1, 0.42);
    s.bezierCurveTo(1.1, -0.15, 0.35, -0.6, 0, -0.95);
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.3,
      bevelSize: 0.16,
      bevelThickness: 0.18,
      bevelSegments: 7,
      curveSegments: 20,
    }).translate(0, 0, -0.15);
  }, []);
  if (scale <= 0.001) return null;
  return (
    <mesh geometry={geo} position={position} rotation={rotation} scale={scale}>
      <meshStandardMaterial
        color={RED}
        metalness={0.35}
        roughness={0.18}
        emissive={RED}
        emissiveIntensity={0.3}
      />
    </mesh>
  );
};
