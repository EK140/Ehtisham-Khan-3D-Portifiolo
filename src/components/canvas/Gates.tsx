
'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3 } from 'three';
import { getCurves } from '@/lib/path';
import { SECTION_COUNT } from '@/lib/scrollState';

function GateDetail() {
  const arcRef = useRef<Group>(null);
  const lightRef = useRef<Group>(null);
  const glassRef = useRef<Group>(null);

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime;

    if (arcRef.current) {
      arcRef.current.rotation.z += dt * 0.018;
    }

    if (lightRef.current) {
      lightRef.current.rotation.z -= dt * 0.12;
    }

    if (glassRef.current) {
      glassRef.current.position.y =
        Math.sin(time * 0.45) * 0.08;
    }
  });

  return (
    <group>
      {/* Fine metallic outer circle */}
      <mesh>
        <torusGeometry args={[3.8, 0.009, 6, 128]} />
        <meshBasicMaterial
          color="#858585"
          transparent
          opacity={0.22}
          toneMapped={false}
        />
      </mesh>

      {/* Rotating copper arc */}
      <group ref={arcRef}>
        <mesh rotation={[0, 0, 0.65]}>
          <torusGeometry
            args={[3.8, 0.025, 6, 128, Math.PI * 0.72]}
          />
          <meshBasicMaterial
            color="#D6324B"
            transparent
            opacity={0.8}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Small moving light points */}
      <group ref={lightRef}>
        {[0, Math.PI].map((angle, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * 3.8,
              Math.sin(angle) * 3.8,
              0.02,
            ]}
          >
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshBasicMaterial
              color="#E25067"
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Minimal floating glass centerpiece */}
      <group ref={glassRef}>
        <mesh position={[0, 0, -0.15]}>
          <icosahedronGeometry args={[0.48, 1]} />
          <meshPhysicalMaterial
            color="#A9A9A9"
            metalness={0.65}
            roughness={0.2}
            transmission={0.15}
            transparent
            opacity={0.72}
            clearcoat={1}
          />
        </mesh>

        <mesh position={[0, 0, -0.15]}>
          <icosahedronGeometry args={[0.52, 1]} />
          <meshBasicMaterial
            color="#D6324B"
            wireframe
            transparent
            opacity={0.16}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function Gates() {
  const items = useMemo(() => {
    const { posCurve } = getCurves(false);

    return Array.from({ length: SECTION_COUNT - 1 }, (_, i) => {
      const t = (i + 0.5) / (SECTION_COUNT - 1);
      const p = posCurve.getPoint(t);
      const tan = posCurve.getTangent(t);

      return {
        p,
        look: p.clone().add(tan),
        i,
      };
    });
  }, []);

  return (
    <>
      {items.map(({ p, look, i }) => (
        <group
          key={i}
          position={p as Vector3}
          onUpdate={(group) => group.lookAt(look)}
        >
          <GateDetail />
        </group>
      ))}
    </>
  );
}
