'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Group } from 'three';
import { makeGlowTexture } from '@/lib/textures';
import { proximity, smooth, useStageVisible } from '../useStageVisible';

export default function ContactScene({ scale = 1 }: { scale?: number }) {
  const root = useRef<Group>(null);
  useStageVisible(root, 5);
  const glow = useMemo(() => makeGlowTexture('255,75,22'), []);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const e = smooth(0.05, 0.9, proximity(5));
    if (root.current) {
      root.current.position.y = Math.sin(t * 0.8) * 0.05 * e;
    }
  });

  return (
    <group ref={root} scale={scale}>
      <mesh position={[0, 0, -2]}>
        <planeGeometry args={[13, 13]} />
        <meshBasicMaterial map={glow} transparent opacity={0.7} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}