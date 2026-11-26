
'use client';

import { MutableRefObject, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  RoundedBox,
  useTexture,
} from '@react-three/drei';

import {
  AdditiveBlending,
  NormalBlending,
  Color,
  Group,
  MathUtils,
  MeshStandardMaterial,
  ShaderMaterial,
} from 'three';

type Seg = {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
};

const E: Seg[] = [
  { x: 0, y: 0, w: 0.62, h: 3.2, r: 0 },
  { x: 0.64, y: 1.29, w: 1.9, h: 0.62, r: 0 },
  { x: 0.49, y: 0, w: 1.6, h: 0.62, r: 0 },
  { x: 0.64, y: -1.29, w: 1.9, h: 0.62, r: 0 },
];

const K: Seg[] = [
  { x: 0, y: 0, w: 0.62, h: 3.2, r: 0 },
  { x: 0.97, y: 0.8, w: 0.6, h: 2.25, r: -0.77 },
  { x: 1.25, y: -0.6, w: 0.6, h: 2.3, r: 0.5 },
];

const LETTERS = [
  { segs: E, x: -3.0 },
  { segs: K, x: 0.7 },
];

const DEPTH = 1.1;

const vertex = `
uniform float uProgress;
uniform float uTime;
uniform float uPx;
uniform float uFade;

attribute vec3 aStart;
attribute float aDelay;
attribute float aSize;
attribute vec3 aColor;

varying float vE;
varying float vA;
varying vec3 vColor;

float ease(float t) {
  return t < 0.5
    ? 4.0 * t * t * t
    : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
}

void main() {
  float p = clamp((uProgress - aDelay * 0.55) / 0.45, 0.0, 1.0);
  float e = ease(p);

  vec3 pos = mix(aStart, position, e);

  pos.x += (1.0 - e) * sin(uTime * 2.0 + aDelay * 20.0) * 0.35;
  pos.y += (1.0 - e) * cos(uTime * 1.7 + aDelay * 30.0) * 0.35;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);

  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPx * (18.0 / max(0.1, -mv.z));

  vE = e;
  vA = (0.35 + 0.65 * e) * uFade;
  vColor = aColor;
}
`;

const fragment = `
varying float vE;
varying float vA;
varying vec3 vColor;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);

  vec3 c = mix(vColor * 0.65, vColor, vE);

  gl_FragColor = vec4(c, a * vA);
}
`;

function Scene({
  progressRef,
  exitRef,
}: {
  progressRef: MutableRefObject<number>;
  exitRef: MutableRefObject<number>;
}) {
  const group = useRef<Group>(null);
  const pts = useRef<ShaderMaterial>(null);
  const photoPts = useRef<ShaderMaterial>(null);

  const solids = useRef<(MeshStandardMaterial | null)[]>([]);

  const photoTexture = useTexture('/images/ehtisham-hero.png');

  // EK particles
  const { positions, starts, delays, sizes, colors } = useMemo(() => {
    const all: { seg: Seg; ox: number }[] = [];

    LETTERS.forEach((l) =>
      l.segs.forEach((seg) => all.push({ seg, ox: l.x }))
    );

    const area = all.reduce(
      (a, s) => a + s.seg.w * s.seg.h,
      0
    );

    const N = 2600;

    const positions = new Float32Array(N * 3);
    const starts = new Float32Array(N * 3);
    const delays = new Float32Array(N);
    const sizes = new Float32Array(N);
    const colors = new Float32Array(N * 3);

    let i = 0;

    all.forEach(({ seg, ox }) => {
      const count = Math.round(
        (seg.w * seg.h * N) / area
      );

      for (let k = 0; k < count && i < N; k++, i++) {
        const lx = (Math.random() - 0.5) * seg.w;
        const ly = (Math.random() - 0.5) * seg.h;

        const c = Math.cos(seg.r);
        const s = Math.sin(seg.r);

        positions[i * 3] =
          ox + seg.x + lx * c - ly * s;

        positions[i * 3 + 1] =
          seg.y + lx * s + ly * c;

        positions[i * 3 + 2] =
          (Math.random() - 0.5) * DEPTH;

        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const R = 10 + Math.random() * 8;

        starts[i * 3] = R * Math.sin(ph) * Math.cos(th);
        starts[i * 3 + 1] = R * Math.sin(ph) * Math.sin(th);
        starts[i * 3 + 2] = R * Math.cos(ph) - 4;

        delays[i] = Math.random();
        sizes[i] = 1.2 + Math.random() * 1.8;

        colors[i * 3] = 1;
        colors[i * 3 + 1] = 0.3;
        colors[i * 3 + 2] = 0.08;
      }
    });

    return { positions, starts, delays, sizes, colors };
  }, []);

  // Real portrait converted into grayscale particles
  const photoData = useMemo(() => {
    const img = photoTexture.image as HTMLImageElement;

    const width = 100;
    const height = 145;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return {
        positions: new Float32Array(0),
        starts: new Float32Array(0),
        delays: new Float32Array(0),
        sizes: new Float32Array(0),
        colors: new Float32Array(0),
      };
    }

    ctx.drawImage(img, 0, 0, width, height);

    const pixels = ctx.getImageData(
      0,
      0,
      width,
      height
    ).data;

    const p: number[] = [];
    const st: number[] = [];
    const dl: number[] = [];
    const sz: number[] = [];
    const col: number[] = [];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = (y * width + x) * 4;

        const r = pixels[index];
        const g = pixels[index + 1];
        const b = pixels[index + 2];
        const alpha = pixels[index + 3];

        const brightness = (r + g + b) / 3;

        // Ignore transparent and almost-black background pixels
        if (alpha < 80 || brightness < 18) continue;

        const tone = Math.max(
  0.16,
  Math.min(0.78, brightness / 255)
);

        // Portrait final position: right side
        p.push(
          4.35 + ((x / (width - 1)) - 0.5) * 4.2,
          2.3 - (y / (height - 1)) * 5.8,
          (Math.random() - 0.5) * 0.12
        );

        // Particles begin scattered around the portrait
        const angle = Math.random() * Math.PI * 2;
        const radius = 8 + Math.random() * 8;

        st.push(
          4.35 + Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          -5 + Math.random() * 8
        );

        dl.push(Math.random());
        sz.push(2.0 + Math.random() * 2.0);

        // Original photo grayscale shades
        col.push(tone, tone, tone);
      }
    }

    return {
      positions: new Float32Array(p),
      starts: new Float32Array(st),
      delays: new Float32Array(dl),
      sizes: new Float32Array(sz),
      colors: new Float32Array(col),
    };
  }, [photoTexture]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uPx: { value: 1 },
      uFade: { value: 1 },
    }),
    []
  );

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const p = progressRef.current;
    const x = exitRef.current;

    const ease = 1 - Math.pow(1 - p, 3);

    const aspect = s.size.width / s.size.height;

    const targetZ =
      aspect < 0.8 ? 24 :
      aspect < 1.2 ? 19 :
      14;

    const z = MathUtils.lerp(
      targetZ + 7,
      targetZ,
      ease
    ) - x * x * 9;

    s.camera.position.set(
      1.4 + Math.sin(t * 0.35) * (1.6 - p),
      0.6 * (1 - p) + Math.cos(t * 0.3) * 0.2,
      z
    );

    s.camera.lookAt(1.4, 0, 0);

    if (group.current) {
      group.current.rotation.y =
        Math.sin(t * 0.5) * 0.35 * (0.4 + p);
    }

    [pts.current, photoPts.current].forEach((material) => {
      if (!material) return;

      material.uniforms.uProgress.value = p;
      material.uniforms.uTime.value = t;
      material.uniforms.uPx.value = s.viewport.dpr;
      material.uniforms.uFade.value =
        1 - 0.55 * MathUtils.smoothstep(p, 0.8, 1);
    });

    const o = MathUtils.smoothstep(p, 0.76, 1);

    solids.current.forEach((m) => {
      if (!m) return;

      m.opacity = o;
      m.emissiveIntensity =
        0.25 + Math.sin(t * 3) * 0.08 + x * 1.5;
    });
  });

  return (
    <>
      <color attach="background" args={['#080808']} />

      <ambientLight intensity={0.25} />

      <pointLight
        position={[4, 3, 6]}
        intensity={260}
        color="#FF1F42"
        distance={40}
        decay={2}
      />

      <pointLight
        position={[-5, 2, -3]}
        intensity={160}
        color="#E50F2D"
        distance={40}
        decay={2}
      />

      <pointLight
        position={[0, -3, 5]}
        intensity={90}
        color="#ffffff"
        distance={40}
        decay={2}
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={5}
          color="#FF1F42"
          position={[-5, 3, -4]}
          scale={[10, 4, 1]}
        />

        <Lightformer
          form="rect"
          intensity={3}
          color="#ffffff"
          position={[5, 4, 4]}
          scale={[8, 2, 1]}
        />
      </Environment>

      <group ref={group} position={[0.25, 0, 0]}>
        {/* Metallic EK letters */}
        {LETTERS.map((l, li) =>
          l.segs.map((seg, si) => (
            <RoundedBox
              key={`${li}-${si}`}
              args={[seg.w, seg.h, DEPTH]}
              radius={0.12}
              smoothness={6}
              position={[l.x + seg.x, seg.y, 0]}
              rotation={[0, 0, seg.r]}
            >
              <meshStandardMaterial
                ref={(m) => {
                  solids.current[li * 10 + si] = m;
                }}
                color="#85071A"
                metalness={1}
                roughness={0.22}
                emissive={new Color('#F60025')}
                emissiveIntensity={0.25}
                envMapIntensity={1.6}
                transparent
                opacity={0}
              />
            </RoundedBox>
          ))
        )}

        {/* EK particle formation */}
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
            <bufferAttribute
              attach="attributes-aStart"
              args={[starts, 3]}
            />
            <bufferAttribute
              attach="attributes-aDelay"
              args={[delays, 1]}
            />
            <bufferAttribute
              attach="attributes-aSize"
              args={[sizes, 1]}
            />
            <bufferAttribute
              attach="attributes-aColor"
              args={[colors, 3]}
            />
          </bufferGeometry>

          <shaderMaterial
            ref={pts}
            uniforms={uniforms}
            vertexShader={vertex}
            fragmentShader={fragment}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </points>

        {/* Real portrait particle formation */}
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[photoData.positions, 3]}
            />
            <bufferAttribute
              attach="attributes-aStart"
              args={[photoData.starts, 3]}
            />
            <bufferAttribute
              attach="attributes-aDelay"
              args={[photoData.delays, 1]}
            />
            <bufferAttribute
              attach="attributes-aSize"
              args={[photoData.sizes, 1]}
            />
            <bufferAttribute
              attach="attributes-aColor"
              args={[photoData.colors, 3]}
            />
          </bufferGeometry>

          <shaderMaterial
            ref={photoPts}
            uniforms={uniforms}
            vertexShader={vertex}
            fragmentShader={fragment}
            transparent
            depthWrite={false}
            blending={NormalBlending}
          />
        </points>
      </group>
    </>
  );
}

export default function Loader3D({
  progressRef,
  exitRef,
}: {
  progressRef: MutableRefObject<number>;
  exitRef: MutableRefObject<number>;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{
        fov: 42,
        near: 0.1,
        far: 100,
        position: [1.4, 0.6, 21],
      }}
      gl={{ antialias: true }}
    >
      <Scene
        progressRef={progressRef}
        exitRef={exitRef}
      />
    </Canvas>
  );
}



