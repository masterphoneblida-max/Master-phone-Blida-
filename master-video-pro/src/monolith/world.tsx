import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { random, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import * as THREE from "three";
import { rounded } from "../testimony/kit3d";
import shapes from "./shapes.json";

export type V3 = [number, number, number];

export const useTex = (name: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const handle = delayRender(name);
    new THREE.TextureLoader()
      .loadAsync(staticFile(`monolith/${name}.png`))
      .then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex(t);
        requestAnimationFrame(() => continueRender(handle));
      })
      .catch(cancelRender);
    return () => continueRender(handle);
  }, [name, delayRender, continueRender, cancelRender]);
  return tex;
};

/** What shiny surfaces see: one big window of light in a dim room. */
const Room: React.FC<{
  readonly light: string;
  readonly room: string;
  readonly env: number;
}> = ({ light, room, env }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const set = new THREE.Scene();
    set.background = new THREE.Color(room);
    const box = (c: string, k: number, p: V3, w: number, h: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(c).multiplyScalar(k),
          side: THREE.DoubleSide,
        }),
      );
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      set.add(m);
    };
    box(light, 8, [-6, 4, 4], 2.2, 7);
    box(light, 5, [1, 8, 1], 8, 2);
    box("#ffffff", 1.6, [8, 0, 3], 1, 9);
    box("#000000", 1, [0, -6, 2], 12, 5);
    const pm = new THREE.PMREMGenerator(gl);
    const map = pm.fromScene(set, 0.015);
    scene.environment = map.texture;
    scene.environmentIntensity = env;
    return () => {
      scene.environment = null;
      map.dispose();
      pm.dispose();
    };
  }, [gl, scene, light, room, env]);
  return null;
};
const Eye: React.FC<{
  readonly pos: V3;
  readonly look: V3;
  readonly roll: number;
  readonly fov: number;
}> = ({ pos, look, roll, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.fov = fov;
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.rotateZ(roll);
  camera.updateProjectionMatrix();
  return null;
};

/** One camera, one key light, one colour of air. */
export const World: React.FC<{
  readonly cam: V3;
  readonly look: V3;
  readonly roll?: number;
  readonly fov?: number;
  readonly light?: string;
  readonly lightFrom?: V3;
  readonly power?: number;
  readonly fill?: number;
  readonly room?: string;
  readonly env?: number;
  readonly fog?: [string, number, number];
  readonly span?: number;
  readonly children: React.ReactNode;
}> = ({
  cam,
  look,
  roll = 0,
  fov = 46,
  light = "#ffffff",
  lightFrom = [-5, 8, 6],
  power = 3,
  fill = 0.35,
  room = "#555555",
  env = 0.5,
  fog,
  span = 7,
  children,
}) => {
  const [aim] = useState(() => new THREE.Object3D());
  aim.position.set(...look);
  return (
    <ThreeCanvas
      width={1080}
      height={1920}
      dpr={1}
      shadows="percentage"
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.NeutralToneMapping,
      }}
      camera={{ fov, near: 0.05, far: 200 }}
      style={{ position: "absolute" }}
    >
      {fog ? <fog attach="fog" args={fog} /> : null}
      <Room light={light} room={room} env={env} />
      <Eye pos={cam} look={look} roll={roll} fov={fov} />
      <ambientLight intensity={fill} />
      <primitive object={aim} />
      <directionalLight
        castShadow
        target={aim}
        position={[
          look[0] + lightFrom[0],
          look[1] + lightFrom[1],
          look[2] + lightFrom[2],
        ]}
        intensity={power}
        color={light}
        shadow-mapSize={[1024, 1024]}
        shadow-radius={6}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-far={60}
      />
      {children}
    </ThreeCanvas>
  );
};

/** Ground that melts into the air at the horizon. */
export const Ground: React.FC<{
  readonly color: string;
  readonly y?: number;
  readonly size?: number;
  readonly opacity?: number;
  readonly rough?: number;
}> = ({ color, y = 0, size = 40, opacity = 1, rough = 0.85 }) => {
  const fade = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    r.addColorStop(0, "#fff");
    r.addColorStop(0.35, "#bbb");
    r.addColorStop(1, "#000");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial
        color={color}
        roughness={rough}
        transparent
        opacity={opacity}
        alphaMap={fade}
        depthWrite={false}
      />
    </mesh>
  );
};
/** Polished floor: the set is drawn a second time, upside down, under it. */
export const Mirror: React.FC<{
  readonly color: string;
  readonly y?: number;
  readonly strength?: number;
  readonly size?: number;
  readonly children: React.ReactNode;
}> = ({ color, y = 0, strength = 0.25, size, children }) => (
  <>
    {children}
    <group position={[0, 2 * y, 0]} scale={[1, -1, 1]}>
      {children}
    </group>
    <Ground
      color={color}
      y={y}
      opacity={1 - strength}
      size={size}
      rough={0.4}
    />
  </>
);

export const Box: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly d: number;
  readonly position: V3;
  readonly rotation?: V3;
  readonly color: string;
  readonly metal?: number;
  readonly rough?: number;
  readonly glow?: number;
  readonly opacity?: number;
}> = ({
  w,
  h,
  d,
  position,
  rotation,
  color,
  metal = 0.1,
  rough = 0.5,
  glow = 0,
  opacity = 1,
}) => (
  <mesh castShadow receiveShadow position={position} rotation={rotation}>
    <boxGeometry args={[w, h, d]} />
    <meshStandardMaterial
      color={color}
      metalness={metal}
      roughness={rough}
      emissive={color}
      emissiveIntensity={glow}
      transparent={opacity < 1}
      opacity={opacity}
    />
  </mesh>
);

type Outline = { o: number[][]; h: number[][][] };
/** A word or logo cut out of solid material. Sits on y = 0. */
export const Solid: React.FC<{
  readonly k: keyof typeof shapes;
  readonly size: number;
  readonly depth?: number;
  readonly position?: V3;
  readonly rotation?: V3;
  readonly color: string;
  readonly side?: string;
  readonly metal?: number;
  readonly rough?: number;
  readonly glow?: number;
}> = ({
  k,
  size,
  depth = 0.3,
  position,
  rotation,
  color,
  side = color,
  metal = 0.2,
  rough = 0.4,
  glow = 0,
}) => {
  const geo = useMemo(() => {
    const list = (shapes[k].s as Outline[]).map((s) => {
      const path = (p: number[][]) =>
        p.map(([x, y]) => new THREE.Vector2(x, y));
      const shape = new THREE.Shape(path(s.o));
      shape.holes.push(...s.h.map((h) => new THREE.Path(path(h))));
      return shape;
    });
    return new THREE.ExtrudeGeometry(list, {
      depth,
      bevelSize: 0.01,
      bevelThickness: 0.02,
      bevelSegments: 2,
      curveSegments: 1,
    }).translate(0, shapes[k].h / 2, -depth / 2);
  }, [k, depth]);
  return (
    <mesh
      castShadow
      receiveShadow
      geometry={geo}
      scale={size}
      position={position}
      rotation={rotation}
    >
      {[color, side].map((c, i) => (
        <meshStandardMaterial
          key={i}
          attach={`material-${i}`}
          color={c}
          metalness={metal}
          roughness={rough}
          emissive={c}
          emissiveIntensity={glow}
        />
      ))}
    </mesh>
  );
};

const PW = 1.52;
const PH = 3.264;
const px = (x: number) => (x / 760 - 0.5) * PW;
const py = (y: number) => (0.5 - y / 1632) * PH;
const INK = {
  cyan: ["#9FC3CE", "#DDEBEF"],
  grey: ["#4A4C58", "#8C8F9C"],
  white: ["#DADDE3", "#F4F5F7"],
} as const;
const Lens: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly r: number;
}> = ({ x, y, r }) => (
  <group position={[px(x), py(y), 0]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh position={[0, 0.012, 0]}>
      <cylinderGeometry args={[r, r * 1.04, 0.024, 64]} />
      <meshStandardMaterial color="#15161C" metalness={0.9} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r * 0.8, r * 0.9, 64]} />
      <meshStandardMaterial color="#5B6070" metalness={1} roughness={0.25} />
    </mesh>
    {[0.78, 0.6, 0.43].map((k, i) => (
      <mesh
        key={k}
        position={[0, 0.0255 + i * 0.0008, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[r * k, 64]} />
        <meshStandardMaterial
          color={["#07080D", "#101426", "#020308"][i]}
          metalness={0.5}
          roughness={0.12}
        />
      </mesh>
    ))}
    <mesh position={[0, -r * 1.42, 0]}>
      <sphereGeometry args={[r * 1.72, 48, 24, 0, Math.PI * 2, 0, 0.49]} />
      <meshPhysicalMaterial
        color="#223056"
        transparent
        opacity={0.3}
        roughness={0.02}
        metalness={0.1}
        envMapIntensity={2.4}
      />
    </mesh>
  </group>
);
/** HONOR 200 Pro. Outline, colours and lens layout measured on the footage. Centre at 0. */
export const Honor: React.FC<{
  readonly tone?: keyof typeof INK;
  readonly position?: V3;
  readonly rotation?: V3;
  readonly scale?: number;
}> = ({ tone = "cyan", position, rotation, scale = 1 }) => {
  const map = useTex(tone);
  const f = useCurrentFrame();
  const sheen = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#000";
    g.fillRect(0, 0, 512, 512);
    const strip = (x: number, w: number, a: number) => {
      const l = g.createLinearGradient(x - w, 0, x + w, w * 0.9);
      l.addColorStop(0, "rgba(255,255,255,0)");
      l.addColorStop(0.5, `rgba(255,255,255,${a})`);
      l.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = l;
      g.fillRect(0, 0, 512, 512);
    };
    strip(150, 95, 0.5);
    strip(262, 22, 0.55);
    strip(430, 60, 0.16);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(0.75, 1);
    return t;
  }, []);
  sheen.offset.x = 0.1 - f / 240 - (rotation?.[1] ?? 0) * 0.55;
  const geo = useMemo(() => {
    const shape = rounded(PW, PH, 0.17);
    const back = new THREE.ShapeGeometry(shape, 14);
    const p = back.getAttribute("position");
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i) / PW + 0.5;
      uv[i * 2 + 1] = p.getY(i) / PH + 0.5;
    }
    back.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const oval = new THREE.Shape();
    oval.absellipse(0, 0, 0.315, 0.555, 0, Math.PI * 2, false, 0);
    const island = (d: number, b: number) =>
      new THREE.ExtrudeGeometry(oval, {
        depth: d,
        bevelSize: b,
        bevelThickness: b,
        bevelSegments: 5,
        curveSegments: 48,
      });
    return {
      back,
      body: new THREE.ExtrudeGeometry(shape, {
        depth: 0.07,
        bevelSize: 0.028,
        bevelThickness: 0.042,
        bevelSegments: 7,
        curveSegments: 14,
      }).translate(0, 0, -0.035),
      rim: island(0.05, 0.022),
      glass: island(0.056, 0.006),
    };
  }, []);
  if (!map) return null;
  const [body, metal] = INK[tone];
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow receiveShadow geometry={geo.body}>
        <meshStandardMaterial color={body} metalness={0.55} roughness={0.25} />
      </mesh>
      <mesh receiveShadow geometry={geo.back} position={[0, 0, 0.0785]}>
        <meshStandardMaterial
          map={map}
          roughness={tone === "grey" ? 0.55 : 0.27}
          metalness={0.08}
        />
      </mesh>
      <mesh geometry={geo.back} position={[0, 0, 0.0805]}>
        <meshBasicMaterial
          map={sheen}
          transparent
          opacity={tone === "grey" ? 0.3 : 0.62}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <group position={[px(252), py(300), 0.078]}>
        <mesh castShadow geometry={geo.rim}>
          <meshStandardMaterial color={metal} metalness={1} roughness={0.16} />
        </mesh>
        <mesh geometry={geo.glass} position={[0, 0, 0.022]}>
          <meshStandardMaterial
            color="#08090F"
            metalness={0.35}
            roughness={0.09}
          />
        </mesh>
      </group>
      <group position={[0, 0, 0.162]}>
        <Lens x={253} y={118} r={0.085} />
        <Lens x={183} y={258} r={0.085} />
        <Lens x={256} y={424} r={0.125} />
        <mesh
          position={[px(325), py(256), 0.004]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.056, 0.056, 0.008, 40]} />
          <meshStandardMaterial color="#E9E6DC" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};
/** Any other phone: a plain dark slab, deliberately without a brand. */
export const Slab: React.FC<{
  readonly position?: V3;
  readonly rotation?: V3;
  readonly scale?: number;
  readonly color?: string;
  readonly glow?: string;
  readonly heat?: number;
}> = ({
  position,
  rotation,
  scale = 1,
  color = "#16181C",
  glow = "#000000",
  heat = 0,
}) => {
  const core = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const g = c.getContext("2d")!;
    g.scale(1, 2);
    const l = g.createRadialGradient(128, 140, 4, 128, 128, 128);
    l.addColorStop(0, "#FFF3C4");
    l.addColorStop(0.22, "#FFB347");
    l.addColorStop(0.55, "rgba(255,84,14,.85)");
    l.addColorStop(1, "rgba(120,12,0,0)");
    g.fillStyle = l;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const geo = useMemo(
    () =>
      new THREE.ExtrudeGeometry(rounded(PW, PH, 0.19), {
        depth: 0.08,
        bevelSize: 0.02,
        bevelThickness: 0.03,
        bevelSegments: 4,
        curveSegments: 12,
      }).translate(0, 0, -0.04),
    [],
  );
  return (
    <mesh
      castShadow
      geometry={geo}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      <meshStandardMaterial
        color={color}
        metalness={0.4}
        roughness={0.3}
        emissive={glow}
        emissiveIntensity={heat * 0.35}
      />
      {heat > 0 ? (
        <mesh position={[0, 0, 0.073]}>
          <planeGeometry args={[PW * 0.94, PH * 0.97]} />
          <meshBasicMaterial
            map={core}
            transparent
            opacity={Math.min(1, heat)}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ) : null}
    </mesh>
  );
};

/** A small statue-like person: gives every object its monumental scale. */
export const Person: React.FC<{
  readonly position: V3;
  readonly turn?: number;
  readonly scale?: number;
  readonly color?: string;
  readonly arm?: number;
  /** both arms thrown up */
  readonly fling?: number;
  readonly lean?: number;
  readonly squash?: number;
}> = ({
  position,
  turn = 0,
  scale = 1,
  color = "#14161A",
  arm = 0,
  fling = 0,
  lean = 0,
  squash = 1,
}) => {
  const mat = <meshStandardMaterial color={color} roughness={0.75} />;
  return (
    <group
      position={position}
      rotation={[0, turn, lean]}
      scale={[scale, scale * squash, scale]}
    >
      {[-0.055, 0.055].map((x) => (
        <mesh key={x} castShadow position={[x, 0.23, 0]}>
          <capsuleGeometry args={[0.043, 0.37, 4, 10]} />
          {mat}
        </mesh>
      ))}
      <mesh castShadow position={[0, 0.63, 0]} scale={[1, 1, 0.62]}>
        <cylinderGeometry args={[0.135, 0.1, 0.4, 20]} />
        {mat}
      </mesh>
      <mesh castShadow position={[0, 0.825, 0]} scale={[1, 0.45, 0.62]}>
        <sphereGeometry args={[0.135, 20, 12]} />
        {mat}
      </mesh>
      <mesh castShadow position={[0, 0.99, 0]} scale={[0.85, 1.05, 0.95]}>
        <sphereGeometry args={[0.085, 20, 16]} />
        {mat}
      </mesh>
      {[-1, 1].map((s) => (
        <group
          key={s}
          position={[s * 0.155, 0.81, 0]}
          rotation={[0, 0, s * 0.1 + (s > 0 ? arm : 0) + s * fling]}
        >
          <mesh castShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.032, 0.36, 4, 8]} />
            {mat}
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Drifting specks: dust, embers or snow, depending on speed and colour. */
export const Specks: React.FC<{
  readonly n: number;
  readonly color: string;
  readonly size?: number;
  readonly area?: V3;
  readonly speed?: number;
  readonly seed?: string;
  readonly opacity?: number;
}> = ({
  n,
  color,
  size = 0.03,
  area = [8, 8, 6],
  speed = 0.2,
  seed = "s",
  opacity = 0.8,
}) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = (k: string) => random(`${seed}${k}${i}`);
    const y = r("y") + (f / 30 / area[1]) * speed * (0.6 + r("v"));
    pos[i * 3] = (r("x") - 0.5) * area[0] + Math.sin(f / 26 + i) * 0.12;
    pos[i * 3 + 1] = (y - Math.floor(y)) * area[1];
    pos[i * 3 + 2] = (r("z") - 0.5) * area[2];
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dot = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, "#fff");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial
        map={dot}
        color={color}
        size={size}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </points>
  );
};
