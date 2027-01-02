import { useMemo } from "react";
import * as THREE from "three";
import { rounded } from "../testimony/kit3d";

type V3 = [number, number, number];

/** A grin as a solid object, so it can fall, ring and turn into its opposite. Centre at 0. */
export const Smile: React.FC<{
  readonly position: V3;
  readonly rotation?: V3;
  readonly scale?: number | V3;
  readonly color?: string;
  readonly glow?: number;
  /** 1 = wraps around a face, 0 = flat */
  readonly wrap?: number;
}> = ({
  position,
  rotation,
  scale = 1,
  color = "#FFF6E6",
  glow = 0.25,
  wrap = 1,
}) => {
  const geo = useMemo(() => {
    // One thick stroke with round ends: reads as a smile, and as its opposite.
    const pt = (u: number) => {
      const a = (u - 0.5) * 2.5;
      const x = Math.sin(a) * 0.5;
      return new THREE.Vector3(
        x,
        0.24 - Math.cos(a) * 0.44,
        -wrap * 0.62 * x * x,
      );
    };
    const path = new THREE.CatmullRomCurve3(
      Array.from({ length: 25 }, (_, k) => pt(k / 24)),
    );
    return {
      tube: new THREE.TubeGeometry(path, 90, 0.085, 20),
      ends: [pt(0), pt(1)],
    };
  }, [wrap]);
  const mat = (
    <meshStandardMaterial
      color={color}
      roughness={0.25}
      emissive={color}
      emissiveIntensity={glow}
    />
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow geometry={geo.tube}>
        {mat}
      </mesh>
      {geo.ends.map((e, k) => (
        <mesh key={k} castShadow position={e}>
          <sphereGeometry args={[0.085, 24, 18]} />
          {mat}
        </mesh>
      ))}
    </group>
  );
};

/** Anyone and no one: a customer without a face, from the chest up. Counter at y = 0. */
export const Customer: React.FC<{
  readonly color: string;
  /** Head bows as the mood drops. */
  readonly bow?: number;
  readonly tilt?: number;
  /** Turns the phone in the hands; 0 = back to the camera. */
  readonly turn?: number;
  readonly phone?: string;
  readonly face?: React.ReactNode;
  readonly eyes?: string;
  /** 0 = wide open, 1 = shut */
  readonly lid?: number;
  /** Eyes drop towards the phone. */
  readonly gaze?: number;
}> = ({
  color,
  bow = 0,
  tilt = 0,
  turn = 0,
  phone = "#2B333D",
  face,
  eyes = "#FFF6E6",
  lid = 0,
  gaze = 0,
}) => {
  const geo = useMemo(() => {
    const lathe = (pts: [number, number][]) =>
      new THREE.LatheGeometry(
        new THREE.SplineCurve(
          pts.map(([x, y]) => new THREE.Vector2(x, y)),
        ).getPoints(70),
        72,
      );
    return {
      head: lathe([
        [0.001, 0.68],
        [0.24, 0.63],
        [0.44, 0.44],
        [0.52, 0.16],
        [0.5, -0.12],
        [0.41, -0.38],
        [0.25, -0.57],
        [0.001, -0.62],
      ]).scale(1, 1, 0.98),
      body: lathe([
        [0.2, 0.62],
        [0.22, 0.4],
        [0.34, 0.24],
        [0.76, 0.1],
        [1.02, -0.12],
        [1.08, -0.5],
        [1.02, -1.6],
      ]).scale(1, 1, 0.55),
      phone: new THREE.ExtrudeGeometry(rounded(0.62, 1.28, 0.09), {
        depth: 0.03,
        bevelSize: 0.012,
        bevelThickness: 0.014,
        bevelSegments: 4,
        curveSegments: 12,
      }).translate(0, 0, -0.015),
    };
  }, []);
  // Hands open a little so the phone can turn between them.
  const part = Math.min(1, Math.abs(turn) / 0.6) * 0.13;
  const skin = <meshStandardMaterial color={color} roughness={0.5} />;
  return (
    <group>
      <mesh
        castShadow
        receiveShadow
        geometry={geo.body}
        position={[0, 1.02, -0.1]}
      >
        {skin}
      </mesh>
      <group position={[0, 1.5, -0.1]} rotation={[bow, 0, tilt]}>
        <mesh castShadow geometry={geo.head} position={[0, 0.72, 0.06]}>
          {skin}
        </mesh>
        {[-1, 1].map((k) => (
          <mesh
            key={k}
            position={[k * 0.19, 0.86 - gaze * 0.07, 0.525]}
            rotation={[0, k * 0.36, 0]}
            scale={[0.058, 0.088 * Math.max(0.1, 1 - lid), 0.03]}
          >
            <sphereGeometry args={[1, 24, 18]} />
            <meshStandardMaterial
              color={eyes}
              emissive={eyes}
              emissiveIntensity={0.4}
            />
          </mesh>
        ))}
        <group position={[0, 0.5, 0.56]}>{face}</group>
      </group>
      <group position={[0, 0.96, 0.95]} rotation={[-0.12, turn, 0]}>
        <mesh castShadow geometry={geo.phone}>
          <meshStandardMaterial color={phone} metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, -0.031]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.56, 1.22]} />
          <meshBasicMaterial color="#EAF6FF" toneMapped={false} />
        </mesh>
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              castShadow
              position={[s * (0.31 + part), 0.98 - i * 0.115, 1.0]}
              rotation={[0, 0, Math.PI / 2 + s * 0.16]}
            >
              <capsuleGeometry args={[0.05, 0.16, 6, 14]} />
              {skin}
            </mesh>
          ))}
          <mesh
            castShadow
            position={[s * (0.42 + part), 0.8, 0.9]}
            scale={[0.75, 1.25, 0.8]}
          >
            <sphereGeometry args={[0.2, 24, 18]} />
            {skin}
          </mesh>
          <mesh
            castShadow
            position={[s * (0.68 + part * 0.6), 0.45, 0.62]}
            rotation={[0.75, 0, s * 0.62]}
          >
            <capsuleGeometry args={[0.15, 0.85, 8, 18]} />
            {skin}
          </mesh>
        </group>
      ))}
    </group>
  );
};
