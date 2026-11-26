'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import type { PointLight } from 'three';
import { CENTERS } from '@/lib/path';
import { scrollState } from '@/lib/scrollState';

/** Six always-on point lights (constant count avoids shader recompiles); intensity follows the camera. */
export default function Lights() {
  const refs = useRef<(PointLight | null)[]>([]);
  useFrame(() => {
    CENTERS.forEach((_, i) => {
      const l = refs.current[i];
      if (!l) return;
      const k = Math.max(0, 1 - Math.abs(scrollState.stage - i));
      l.intensity = 140 * (0.12 + 0.88 * k) + (i === 1 ? scrollState.cardHover * 120 : 0);
    });
  });
  return (
    <>
      <ambientLight intensity={0.18} />
      <directionalLight position={[6, 8, 6]} intensity={0.5} color="#ffffff" />
      {CENTERS.map((c, i) => (
        <pointLight
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[c[0] + (i % 2 ? -2.5 : 2.5), c[1] + 2.2, c[2] + 4]}
          color={i % 2 ? '#FF1F42' : '#E50F2D'}
          distance={36}
          decay={2}
          intensity={20}
        />
      ))}
      {/* Local studio reflections: no network HDR needed */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5} color="#FF1F42" position={[-6, 3, -4]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[6, 5, 4]} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={4} color="#E50F2D" position={[0, -4, 6]} scale={6} />
      </Environment>
    </>
  );
}
