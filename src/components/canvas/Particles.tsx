
'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, Color, ShaderMaterial } from 'three';

const vertex = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPx;

attribute float aPhase;
attribute float aScale;

varying float vAlpha;

void main() {
  vec3 p = position;

  p.y += sin(uTime * 0.25 + aPhase) * 0.35;
  p.x += cos(uTime * 0.2 + aPhase * 1.3) * 0.25;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);

  gl_Position = projectionMatrix * mv;

  float d = max(0.1, -mv.z);

  gl_PointSize = uSize * aScale * uPx * (24.0 / d);

  float nearFade = smoothstep(6.0, 12.0, d);
  float farFade = 1.0 - smoothstep(65.0, 90.0, d);

  vAlpha = nearFade * farFade;
}
`;

const fragment = /* glsl */ `
uniform vec3 uColor;

varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);

  float a = 1.0 - smoothstep(0.12, 0.5, d);

  gl_FragColor = vec4(uColor, a * vAlpha * 0.32);
}
`;

export default function Particles({
  count = 320,
}: {
  count?: number;
}) {
  const mat = useRef<ShaderMaterial>(null);

  const dpr = useThree((s) => s.viewport.dpr);

  const { positions, phases, scales } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 2] = 14 - Math.random() * 215;

      phases[i] = Math.random() * Math.PI * 2;

      scales[i] = 0.35 + Math.random() * 0.75;
    }

    return { positions, phases, scales };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 1.15 },
      uPx: { value: 1 },
      uColor: { value: new Color('#BF3E52') },
    }),
    []
  );

  useFrame((state) => {
    if (!mat.current) return;

    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uPx.value = dpr;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aPhase"
          args={[phases, 1]}
        />
        <bufferAttribute
          attach="attributes-aScale"
          args={[scales, 1]}
        />
      </bufferGeometry>

      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
