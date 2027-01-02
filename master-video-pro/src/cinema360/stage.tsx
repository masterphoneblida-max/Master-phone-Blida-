import { useFrame, useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Air } from "./palette";
import { aim, type Shot } from "./rig";

/** What polished things see: three soft boxes in a bright studio. */
const Softboxes: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const set = new THREE.Scene();
    set.background = new THREE.Color("#8d949c");
    const box = (
      k: number,
      p: [number, number, number],
      w: number,
      h: number,
    ) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(k, k, k),
          side: THREE.DoubleSide,
        }),
      );
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      set.add(m);
    };
    box(9, [-6, 4, 3], 2, 8);
    box(5, [1, 8, 0], 9, 3);
    box(3.5, [7, 2, 5], 1.2, 8);
    box(0.12, [0, -6, 0], 14, 14);
    box(0.25, [3, 0, -8], 4, 9);
    const pm = new THREE.PMREMGenerator(gl);
    const map = pm.fromScene(set, 0.02).texture;
    scene.environment = map;
    return () => {
      scene.environment = null;
      map.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

const QUAD = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const W = 1080;
const H = 1920;

/** Takes several pictures per frame through different parts of the lens and the shutter, then averages them: real motion blur, depth of field and smooth edges. */
const Lens: React.FC<{
  readonly shot: (f: number, sub?: number) => Shot;
  readonly samples: number;
  readonly shutter: number;
  readonly heat: number;
  readonly veil: readonly [string, number];
  readonly floor: React.RefObject<THREE.Mesh | null>;
  readonly mirror: THREE.WebGLRenderTarget;
  readonly mirrorMatrix: THREE.Matrix4;
  readonly floorY: number;
}> = ({
  shot,
  samples,
  shutter,
  heat,
  veil,
  floor,
  mirror,
  mirrorMatrix,
  floorY,
}) => {
  const f = useCurrentFrame();
  const kit = useMemo(() => {
    const rt = (samplesMs = 0) =>
      new THREE.WebGLRenderTarget(W, H, {
        type: THREE.HalfFloatType,
        samples: samplesMs,
      });
    const quad = (fragment: string, extra = {}) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: QUAD,
        fragmentShader: fragment,
        uniforms: {
          t: { value: null },
          k: { value: 1 },
          f: { value: 0 },
          heat: { value: 0 },
          veil: { value: new THREE.Color() },
          v: { value: 0 },
        },
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        ...extra,
      });
      const scene = new THREE.Scene();
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return { scene, m };
    };
    return {
      one: rt(),
      sum: rt(),
      add: quad(
        `uniform sampler2D t; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(min(texture2D(t, vUv).rgb, vec3(12.)) * k, 1.); }`,
        { blending: THREE.AdditiveBlending, transparent: true },
      ),
      out: quad(`uniform sampler2D t; uniform float f, heat, v; uniform vec3 veil; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + f * 1.37) * 43758.5453); }
        vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
        void main(){
          vec2 u = vUv;
          u.x += heat * .004 * sin(u.y * 46. + f * .55) * sin(u.y * 13. - f * .21);
          vec3 c = texture2D(t, u).rgb;
          vec3 hi = .78 + .22 * (1. - exp(-(c - .78) / .3));
          c = mix(c, hi, step(.78, c));
          c = mix(c, veil, v);
          vec2 q = vUv - .5; c *= 1. - .32 * smoothstep(.28, .85, length(q * vec2(.8, 1.)));
          c = srgb(clamp(c, 0., 1.)); c += (h(gl_FragCoord.xy) - .5) * .022;
          gl_FragColor = vec4(c, 1.);
        }`),
      flat: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      virtual: new THREE.PerspectiveCamera(),
    };
  }, []);
  useFrame(({ gl, scene, camera: c }) => {
    const camera = c as THREE.PerspectiveCamera;
    const a = shot(f, -shutter / 2);
    const b = shot(f, shutter / 2);
    const moved =
      Math.hypot(...a.pos.map((p, i) => p - b.pos[i])) +
      Math.hypot(...a.look.map((p, i) => p - b.look[i]));
    const mid = shot(f);
    const n = Math.round(
      samples *
        (moved > 0.7
          ? 1.6
          : moved > 0.25 || mid.iris > 0.02
            ? 1
            : moved > 0.06 || mid.iris > 0.004
              ? 0.7
              : 0.5),
    );
    gl.toneMapping = THREE.NoToneMapping;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    gl.setClearColor(0x000000, 1);
    gl.setRenderTarget(kit.sum);
    gl.clear();
    for (let i = 0; i < n; i++) {
      const s = shot(f, shutter * ((i + 0.5) / n - 0.5));
      aim(camera, s);
      const r = s.iris * Math.sqrt((((i * 7) % n) + 0.5) / n);
      const angle = i * 2.39996;
      const [dx, dy] = [r * Math.cos(angle), r * Math.sin(angle)];
      const e = camera.matrixWorld.elements;
      const dir = new THREE.Vector3(-e[8], -e[9], -e[10]);
      const far = Math.max(
        0.05,
        new THREE.Vector3(...s.focus).sub(camera.position).dot(dir),
      );
      camera.position.addScaledVector(new THREE.Vector3(e[0], e[1], e[2]), dx);
      camera.position.addScaledVector(new THREE.Vector3(e[4], e[5], e[6]), dy);
      camera.updateMatrixWorld(true);
      const p = camera.projectionMatrix.elements;
      const jx = ((i * 0.7549) % 1) - 0.5;
      const jy = ((i * 0.5698) % 1) - 0.5;
      p[8] += (-p[0] * dx) / far + (jx * 2) / W;
      p[9] += (-p[5] * dy) / far + (jy * 2) / H;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

      if (
        floor.current &&
        floor.current.visible &&
        camera.position.y > floorY
      ) {
        const v = kit.virtual;
        v.position.copy(camera.position);
        v.position.y = 2 * floorY - v.position.y;
        const t = new THREE.Vector3()
          .copy(camera.position)
          .add(new THREE.Vector3(-e[8], -e[9], -e[10]));
        t.y = 2 * floorY - t.y;
        v.up.set(e[4], -e[5], e[6]);
        v.lookAt(t);
        v.updateMatrixWorld(true);
        v.projectionMatrix.copy(camera.projectionMatrix);
        mirrorMatrix
          .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
          .multiply(v.projectionMatrix)
          .multiply(v.matrixWorldInverse);
        // Nothing below the floor may show up in it: tilt the near plane onto the floor.
        const plane = new THREE.Plane(
          new THREE.Vector3(0, 1, 0),
          -floorY - 0.002,
        ).applyMatrix4(v.matrixWorldInverse);
        const k = new THREE.Vector4(
          plane.normal.x,
          plane.normal.y,
          plane.normal.z,
          plane.constant,
        );
        const m = v.projectionMatrix.elements;
        const q = new THREE.Vector4(
          (Math.sign(k.x) + m[8]) / m[0],
          (Math.sign(k.y) + m[9]) / m[5],
          -1,
          (1 + m[10]) / m[14],
        );
        k.multiplyScalar(2 / k.dot(q));
        m[2] = k.x;
        m[6] = k.y;
        m[10] = k.z + 1;
        m[14] = k.w;
        floor.current.visible = false;
        gl.setRenderTarget(mirror);
        gl.clear();
        gl.render(scene, v);
        floor.current.visible = true;
      }
      gl.setRenderTarget(kit.one);
      gl.clear();
      gl.render(scene, camera);
      gl.autoClear = false;
      kit.add.m.uniforms.t.value = kit.one.texture;
      kit.add.m.uniforms.k.value = 1 / n;
      gl.setRenderTarget(kit.sum);
      gl.render(kit.add.scene, kit.flat);
      gl.autoClear = true;
    }
    const u = kit.out.m.uniforms;
    u.t.value = kit.sum.texture;
    u.f.value = f % 97;
    u.heat.value = heat;
    u.veil.value.set(veil[0]);
    u.v.value = veil[1];
    gl.setRenderTarget(null);
    gl.render(kit.out.scene, kit.flat);
  }, 1);
  return null;
};

const Sky: React.FC<{ readonly air: Required<Air>; readonly at: Shot }> = ({
  air,
  at,
}) => {
  const m = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          a: { value: new THREE.Color() },
          b: { value: new THREE.Color() },
        },
        vertexShader: `varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: `uniform vec3 a, b; varying vec3 d; void main(){ float y = normalize(d).y; gl_FragColor = vec4(mix(b, a, smoothstep(.0, .62, y)), 1.); }`,
      }),
    [],
  );
  m.uniforms.a.value.set(air.sky);
  m.uniforms.b.value.set(air.horizon);
  return (
    <mesh
      material={m}
      position={at.pos}
      renderOrder={-10}
      frustumCulled={false}
    >
      <sphereGeometry args={[180, 24, 16]} />
    </mesh>
  );
};

/** Polished floor. `front` is a circle of a second colour that can sweep over it. */
const Floor: React.FC<{
  readonly refFloor: React.RefObject<THREE.Mesh | null>;
  readonly air: Required<Air>;
  readonly at: Shot;
  readonly y: number;
  readonly gloss: number;
  readonly mirror: THREE.WebGLRenderTarget;
  readonly mirrorMatrix: THREE.Matrix4;
  readonly front?: {
    readonly x: number;
    readonly z: number;
    readonly r: number;
    readonly color: string;
    readonly rim: string;
  };
}> = ({ refFloor, air, at, y, gloss, mirror, mirrorMatrix, front }) => {
  const u = useMemo(
    () => ({
      tM: { value: mirror.texture },
      uM: { value: mirrorMatrix },
      uG: { value: gloss },
      uF: { value: new THREE.Vector3(0, 0, -1) },
      uC: { value: new THREE.Color() },
      uR: { value: new THREE.Color() },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mirror, mirrorMatrix],
  );
  u.uG.value = gloss;
  u.uF.value.set(front?.x ?? 0, front?.z ?? 0, front?.r ?? -1);
  u.uC.value.set(front?.color ?? "#fff");
  u.uR.value.set(front?.rim ?? "#fff");
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      roughness: 0.55,
      envMapIntensity: 0.25,
    });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vW;")
        .replace(
          "#include <fog_vertex>",
          "#include <fog_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;",
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying vec3 vW; uniform sampler2D tM; uniform mat4 uM; uniform float uG; uniform vec3 uF, uC, uR;",
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float dF = length(vW.xz - uF.xy) + .12 * sin(atan(vW.z - uF.y, vW.x - uF.x) * 9.);
          if (uF.z > 0.) diffuseColor.rgb = mix(uC, diffuseColor.rgb, smoothstep(uF.z - .15, uF.z, dF));`,
        )
        .replace(
          "#include <opaque_fragment>",
          `vec4 mp = uM * vec4(vW, 1.); vec2 mu = mp.xy / mp.w; vec3 mr = vec3(0.); float mw = 0.;
          for (int i = -3; i <= 3; i++) for (int j = -1; j <= 1; j++) { float w = exp(-float(i*i) * .16 - float(j*j) * .5); mr += w * min(texture2D(tM, mu + vec2(float(j) * .0035, float(i) * .0045)).rgb, vec3(3.)); mw += w; }
          float gr = 1. - abs(dot(normalize(cameraPosition - vW), vec3(0., 1., 0.)));
          outgoingLight = mix(outgoingLight, mr / mw, uG * (.25 + .75 * gr * gr));
          if (uF.z > 0.) outgoingLight += uR * exp(-abs(dF - uF.z) * 5.) * .8;
          #include <opaque_fragment>`,
        );
    };
    return m;
  }, [u]);
  mat.color.set(air.ground);
  return (
    <mesh
      ref={refFloor}
      material={mat}
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={[at.pos[0], y, at.pos[2]]}
    >
      <planeGeometry args={[300, 300]} />
    </mesh>
  );
};

/** The whole world: sky, floor, light and lens, all driven by the camera path and the colour script. */
export const Stage: React.FC<{
  readonly shot: (f: number, sub?: number) => Shot;
  readonly air: (f: number) => Required<Air>;
  readonly samples?: number;
  readonly shutter?: number;
  readonly floorY?: number;
  readonly floor?: boolean;
  readonly gloss?: number;
  readonly front?: React.ComponentProps<typeof Floor>["front"];
  readonly lightFrom?: readonly [number, number, number];
  readonly span?: number;
  /** Shimmering air, 0 to 1. */
  readonly heat?: number;
  /** A colour over the whole picture (steam, darkness in a lens), 0 to 1. */
  readonly veil?: readonly [string, number];
  readonly children: React.ReactNode;
}> = ({
  shot,
  air,
  samples = 8,
  shutter = 0.55,
  floorY = 0,
  floor = true,
  gloss = 0.5,
  front,
  lightFrom = [-5, 9, 6],
  span = 6,
  heat = 0,
  veil = ["#fff", 0],
  children,
}) => {
  const f = useCurrentFrame();
  const s = shot(f);
  const a = air(f);
  const [target] = useState(() => new THREE.Object3D());
  const ref = useRef<THREE.Mesh | null>(null);
  const [mirror] = useState(
    () => new THREE.WebGLRenderTarget(270, 480, { type: THREE.HalfFloatType }),
  );
  const [mirrorMatrix] = useState(() => new THREE.Matrix4());
  target.position.set(...s.focus);
  return (
    <ThreeCanvas
      width={W}
      height={H}
      dpr={1}
      shadows="percentage"
      gl={{ antialias: false, alpha: false }}
      camera={{ fov: 46, near: 0.02, far: 400 }}
      style={{ position: "absolute" }}
    >
      <fog attach="fog" args={[a.horizon, a.fog[0], a.fog[1]]} />
      <Softboxes />
      <EnvLevel k={a.env} />
      <Sky air={a} at={s} />
      <hemisphereLight args={[a.sky, a.ground, a.fill * 2.2]} />
      <primitive object={target} />
      <directionalLight
        castShadow
        target={target}
        position={[
          s.focus[0] + lightFrom[0],
          s.focus[1] + lightFrom[1],
          s.focus[2] + lightFrom[2],
        ]}
        intensity={a.power}
        color={a.light}
        shadow-mapSize={[1536, 1536]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-far={50}
      />
      {floor ? (
        <Floor
          refFloor={ref}
          air={a}
          at={s}
          y={floorY}
          gloss={gloss}
          mirror={mirror}
          mirrorMatrix={mirrorMatrix}
          front={front}
        />
      ) : null}
      {children}
      <Lens
        shot={shot}
        samples={samples}
        shutter={shutter}
        heat={heat}
        veil={veil}
        floor={ref}
        mirror={mirror}
        mirrorMatrix={mirrorMatrix}
        floorY={floorY}
      />
    </ThreeCanvas>
  );
};
const EnvLevel: React.FC<{ readonly k: number }> = ({ k }) => {
  const scene = useThree((s) => s.scene);
  scene.environmentIntensity = k;
  return null;
};
