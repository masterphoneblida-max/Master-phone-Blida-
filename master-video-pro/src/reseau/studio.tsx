import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { staticFile, useDelayRender } from "remotion";
import * as THREE from "three";
import { rounded } from "../testimony/kit3d";

type V3 = [number, number, number];

const useTex = (name: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const handle = delayRender(name);
    new THREE.TextureLoader()
      .loadAsync(staticFile(`reseau/${name}.png`))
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

/** White soft boxes around the product, as in a photo studio. */
const Softboxes: React.FC<{ readonly tint: string }> = ({ tint }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#9a9a9a");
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
      room.add(m);
    };
    box("#ffffff", 6, [0, 7, 2], 8, 3);
    box("#ffffff", 5, [-7, 1, 3], 1.6, 8);
    box(tint, 2.4, [7, 0, 3], 3, 9);
    box("#101010", 1, [2, -6, 3], 9, 4);
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(room, 0.02);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene, tint]);
  return null;
};

const View: React.FC<{ readonly pos: V3; readonly look: V3 }> = ({
  pos,
  look,
}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
  return null;
};

export const Studio: React.FC<{
  readonly cam: V3;
  readonly look: V3;
  readonly tint: string;
  readonly children: React.ReactNode;
}> = ({ cam, look, tint, children }) => {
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
      camera={{ fov: 32, near: 0.1, far: 80 }}
      style={{ position: "absolute" }}
    >
      <Softboxes tint={tint} />
      <View pos={cam} look={look} />
      <ambientLight intensity={0.75} />
      <primitive object={aim} />
      <directionalLight
        castShadow
        target={aim}
        position={[look[0] - 4, look[1] + 9, 7]}
        intensity={2.6}
        color="#fff8ef"
        shadow-mapSize={[1024, 1024]}
        shadow-radius={9}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={40}
      />
      {children}
    </ThreeCanvas>
  );
};

export const Shade: React.FC<{
  readonly y: number;
  readonly opacity?: number;
}> = ({ y, opacity = 0.3 }) => (
  <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <planeGeometry args={[60, 60]} />
    <shadowMaterial opacity={opacity} />
  </mesh>
);

/** Matte painted block or disc for the product to stand on. */
export const Block: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly d: number;
  readonly color: string;
  readonly position: V3;
  readonly rotation?: V3;
  readonly round?: boolean;
  readonly gloss?: number;
}> = ({ w, h, d, color, position, rotation, round, gloss = 0.55 }) => {
  const geo = useMemo(() => {
    if (round) return new THREE.CylinderGeometry(w / 2, w / 2, 1, 96);
    return new THREE.ExtrudeGeometry(rounded(w, d, 0.1), {
      depth: 1,
      bevelEnabled: false,
      curveSegments: 8,
    })
      .rotateX(-Math.PI / 2)
      .translate(0, -0.5, 0);
  }, [w, d, round]);
  return (
    <mesh
      castShadow
      receiveShadow
      geometry={geo}
      position={position}
      rotation={rotation}
      scale={[1, Math.max(0.001, h), 1]}
    >
      <meshStandardMaterial color={color} roughness={gloss} metalness={0.05} />
    </mesh>
  );
};

const PW = 1.5;
const PH = 3.16;
/** Galaxy A27: real outline, colour and three-lens camera from the footage. */
export const A27: React.FC<{
  readonly position: V3;
  readonly rotation: V3;
  readonly scale?: number;
}> = ({ position, rotation, scale = 1 }) => {
  const map = useTex("a27");
  const geo = useMemo(() => {
    const uv = (g: THREE.BufferGeometry) => {
      const p = g.getAttribute("position");
      const a = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) {
        a[i * 2] = p.getX(i) / PW + 0.5;
        a[i * 2 + 1] = p.getY(i) / PH + 0.5;
      }
      g.setAttribute("uv", new THREE.BufferAttribute(a, 2));
      return g;
    };
    const shape = rounded(PW, PH, 0.19);
    const pill = rounded(0.34, 0.9, 0.17);
    return {
      body: new THREE.ExtrudeGeometry(shape, {
        depth: 0.13,
        bevelSize: 0.016,
        bevelThickness: 0.025,
        bevelSegments: 4,
        curveSegments: 14,
      }).translate(0, 0, -0.065),
      back: uv(new THREE.ShapeGeometry(shape, 14)).translate(0, 0, 0.0915),
      pill: uv(
        new THREE.ExtrudeGeometry(pill, {
          depth: 0.035,
          bevelSize: 0.008,
          bevelThickness: 0.01,
          bevelSegments: 2,
          curveSegments: 16,
        }).translate((157 / 760 - 0.5) * PW, (0.5 - 279 / 1600) * PH, 0),
      ).translate(0, 0, 0.088),
    };
  }, []);
  if (!map) return null;
  const skin = (
    <meshStandardMaterial
      map={map}
      emissiveMap={map}
      emissive="#ffffff"
      emissiveIntensity={0.3}
      roughness={0.24}
      metalness={0.1}
      envMapIntensity={0.7}
    />
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow geometry={geo.body}>
        <meshStandardMaterial color="#2B3046" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh geometry={geo.back}>{skin}</mesh>
      <mesh geometry={geo.pill}>{skin}</mesh>
    </group>
  );
};

/** HONOR 600 Lite box, redrawn from the one on the counter. */
export const HonorBox: React.FC<{
  readonly position: V3;
  readonly rotation: V3;
  readonly scale?: number;
}> = ({ position, rotation, scale = 1 }) => {
  const lid = useTex("lid");
  const front = useTex("front");
  if (!lid || !front) return null;
  const w = 1.6;
  const h = 3.2;
  const d = 0.94;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#f4f4f3" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, d / 2 + 0.002]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={lid} roughness={0.5} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={front} roughness={0.5} />
      </mesh>
    </group>
  );
};
