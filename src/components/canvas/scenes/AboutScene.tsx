'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import { AdditiveBlending, Group, MathUtils, Mesh, MeshStandardMaterial } from 'three';
import { makeCardTexture, makeGlowTexture } from '@/lib/textures';
import { scrollState } from '@/lib/scrollState';
import { setCursorHover } from '@/lib/cursor';
import { proximity, smooth, useStageVisible } from '../useStageVisible';

export default function AboutScene({ scale = 1 }: { scale?: number }) {
  const root = useRef<Group>(null);
  const card = useRef<Group>(null);
  const edgeMat = useRef<MeshStandardMaterial>(null);
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  const hovered = useRef(false);
  const tilt = useRef({ x: 0, y: 0 });
  useStageVisible(root, 1);

  const tex = useTexture('/images/portrait-1.png');
  // Crop (never stretch): top ~69% of the portrait inside a 2.8 x 2.9 window.
  const photoTex = useMemo(() => {
    const t = tex.clone();
    t.repeat.set(1, 0.691);
    t.offset.set(0, 0.309);
    t.needsUpdate = true;
    return t;
  }, [tex]);
  const text = useMemo(() => makeCardTexture(), []);
  const glow = useMemo(() => makeGlowTexture('255,75,22'), []);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const g = card.current;
    if (!g) return;
    // Entrance/exit follows camera distance: the card spins in as the camera arrives.
    const e = smooth(0.12, 0.9, proximity(1));
    const side = scrollState.stage < 1 ? -1 : 1;
    scrollState.cardHover = MathUtils.damp(scrollState.cardHover, hovered.current ? 1 : 0, 6, dt);

    tilt.current.y = MathUtils.damp(tilt.current.y, scrollState.pointer.x * 0.65, 7, dt);
    tilt.current.x = MathUtils.damp(tilt.current.x, -scrollState.pointer.y * 0.4, 7, dt);

    g.rotation.y = tilt.current.y + (1 - e) * side * 1.6 + Math.sin(t * 0.6) * 0.04;
    g.rotation.x = tilt.current.x + Math.cos(t * 0.5) * 0.02;
    g.position.y = Math.sin(t * 0.9) * 0.08;
    g.position.z = -(1 - e) * 7 + scrollState.cardHover * 0.5;
    g.scale.setScalar(0.55 + 0.45 * e + scrollState.cardHover * 0.04);

    if (edgeMat.current) edgeMat.current.emissiveIntensity = 1.1 + scrollState.cardHover * 2.4;
    if (ringA.current) ringA.current.rotation.z = t * 0.2;
    if (ringB.current) ringB.current.rotation.z = -t * 0.14;
  });

  return (
    <group ref={root} scale={scale}>
      <mesh position={[0, 0, -2]}>
        <planeGeometry args={[12, 12]} />
        <meshBasicMaterial map={glow} transparent opacity={0.55} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={ringA} position={[0, 0, -0.8]}>
        <torusGeometry args={[3.9, 0.02, 12, 128]} />
        <meshStandardMaterial color="#E50F2D" emissive="#E50F2D" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <mesh ref={ringB} position={[0, 0, -1.2]} rotation={[0.5, 0.3, 0]}>
        <torusGeometry args={[4.6, 0.012, 12, 128]} />
        <meshStandardMaterial color="#FF1F42" emissive="#FF1F42" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>

      <group
        ref={card}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
          setCursorHover(true);
        }}
        onPointerOut={() => {
          hovered.current = false;
          setCursorHover(false);
        }}
      >
        <RoundedBox args={[3.48, 5.28, 0.1]} radius={0.17} smoothness={4} position={[0, 0, -0.04]}>
          <meshStandardMaterial ref={edgeMat} color="#E50F2D" emissive="#E50F2D" emissiveIntensity={1.1} toneMapped={false} />
        </RoundedBox>
        <RoundedBox args={[3.4, 5.2, 0.14]} radius={0.15} smoothness={5}>
          <meshStandardMaterial color="#17120f" metalness={1} roughness={0.28} envMapIntensity={1.4} />
        </RoundedBox>
        <RoundedBox args={[0.9, 0.14, 0.05]} radius={0.06} smoothness={3} position={[0, 2.3, 0.08]}>
          <meshStandardMaterial color="#050505" metalness={0.6} roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.5, 0.075]}>
          <planeGeometry args={[2.88, 2.98]} />
          <meshBasicMaterial color="#E50F2D" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.5, 0.08]}>
          <planeGeometry args={[2.8, 2.9]} />
          <meshBasicMaterial map={photoTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, -1.72, 0.078]}>
          <planeGeometry args={[3.0, 1.58]} />
          <meshBasicMaterial map={text} transparent toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.095]} renderOrder={3}>
          <planeGeometry args={[3.3, 5.1]} />
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.13} roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={3} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
