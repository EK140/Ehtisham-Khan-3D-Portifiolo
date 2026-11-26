
'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';

import {
  AdditiveBlending,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Texture,
} from 'three';

import { journey } from '@/data/journey';
import { makeGlowTexture } from '@/lib/textures';
import { scrollState } from '@/lib/scrollState';
import { proximity, smooth, useStageVisible } from '../useStageVisible';

const GAP = 2.3;
const PHOTO_X = -1.5;
const PHOTO_Y = -0.4;

type Motion = {
  direction: React.MutableRefObject<number>;
  velocity: React.MutableRefObject<number>;
};

function RedAtmosphere() {
  const group = useRef<Group>(null);
  const particles = useRef<Group>(null);
  const glowMaterial = useRef<MeshBasicMaterial>(null);

  const glow = useMemo(() => makeGlowTexture('255,20,55'), []);

  const particlePositions = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        x: Math.sin(i * 12.3) * 3.7,
        y: Math.cos(i * 8.7) * 3.7,
        z: -1.2 - (i % 5) * 0.25,
        size: 0.018 + (i % 4) * 0.013,
      })),
    []
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;

    if (group.current) {
      group.current.rotation.z = MathUtils.damp(
        group.current.rotation.z,
        Math.sin(t * 0.16) * 0.035,
        2,
        dt
      );
    }

    if (glowMaterial.current) {
      glowMaterial.current.opacity = 0.42 + Math.sin(t * 1.2) * 0.08;
    }

    if (particles.current) {
      particles.current.children.forEach((child, i) => {
        child.position.y += dt * (0.06 + (i % 4) * 0.025);

        if (child.position.y > 4) child.position.y = -4;

        child.scale.setScalar(0.8 + Math.sin(t * 1.5 + i) * 0.22);
      });
    }
  });

  return (
    <group ref={group} position={[PHOTO_X, PHOTO_Y, -1.5]}>
      <mesh>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial
          ref={glowMaterial}
          map={glow}
          transparent
          opacity={0.48}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 0, -0.8]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial
          color="#160008"
          transparent
          opacity={0.85}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 0, -0.65]}>
        <planeGeometry args={[6.5, 7]} />
        <meshBasicMaterial
          map={glow}
          transparent
          opacity={0.38}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {[-2.2, -1.1, 0, 1.1, 2.2].map((x, i) => (
        <mesh
          key={i}
          position={[x, 0, -0.45]}
          rotation={[0, 0, (i - 2) * 0.12]}
        >
          <planeGeometry args={[0.035, 7]} />
          <meshBasicMaterial
            color="#FF173E"
            transparent
            opacity={0.19}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ))}

      <group ref={particles}>
        {particlePositions.map((p, i) => (
          <mesh key={i} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[p.size, 10, 10]} />
            <meshBasicMaterial
              color={i % 3 === 0 ? '#FF173E' : '#A80D2B'}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function ModelShine() {
  const halo = useRef<MeshBasicMaterial>(null);
  const glow = useMemo(() => makeGlowTexture('255,20,55'), []);

  useFrame((state) => {
    if (halo.current) {
      halo.current.opacity =
        0.28 + Math.sin(state.clock.elapsedTime * 1.5) * 0.07;
    }
  });

  return (
    <group position={[PHOTO_X, PHOTO_Y, -0.25]}>
      <mesh>
        <planeGeometry args={[5.7, 7.2]} />
        <meshBasicMaterial
          ref={halo}
          map={glow}
          transparent
          opacity={0.3}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function LightningPedestal() {
  const base = useRef<Group>(null);
  const outerRing = useRef<Mesh>(null);
  const innerRing = useRef<Mesh>(null);
  const energy = useRef<Group>(null);
  const glowMaterial = useRef<MeshBasicMaterial>(null);

  const glow = useMemo(() => makeGlowTexture('255,20,55'), []);

  const sparks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        angle: (i / 16) * Math.PI * 2,
        height: 0.16 + (i % 4) * 0.1,
        radius: 0.83 + (i % 2) * 0.12,
      })),
    []
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;

    if (base.current) {
      base.current.rotation.y = Math.sin(t * 0.35) * 0.035;
    }

    if (outerRing.current) outerRing.current.rotation.z += dt * 0.3;
    if (innerRing.current) innerRing.current.rotation.z -= dt * 0.55;

    if (energy.current) {
      energy.current.children.forEach((spark, i) => {
        spark.scale.y = 0.65 + Math.sin(t * 4 + i * 1.7) * 0.35;
      });
    }

    if (glowMaterial.current) {
      glowMaterial.current.opacity = 0.45 + Math.sin(t * 2.5) * 0.15;
    }
  });

  return (
    <group position={[PHOTO_X, -3.82, 0.05]}>
      <mesh position={[0, -0.05, -0.12]}>
        <planeGeometry args={[4, 1.3]} />
        <meshBasicMaterial
          ref={glowMaterial}
          map={glow}
          transparent
          opacity={0.55}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <group ref={base}>
        <mesh position={[0, -0.12, 0]}>
          <cylinderGeometry args={[1.02, 1.12, 0.2, 96]} />
          <meshStandardMaterial
            color="#101218"
            metalness={0.98}
            roughness={0.16}
            emissive="#35000D"
            emissiveIntensity={0.7}
          />
        </mesh>

        <mesh position={[0, -0.005, 0]}>
          <cylinderGeometry args={[0.97, 1.02, 0.045, 96]} />
          <meshStandardMaterial
            color="#9FA9B7"
            metalness={1}
            roughness={0.14}
          />
        </mesh>

        <mesh position={[0, 0.022, 0]}>
          <cylinderGeometry args={[0.82, 0.82, 0.018, 96]} />
          <meshStandardMaterial
            color="#18121A"
            metalness={0.95}
            roughness={0.2}
            emissive="#510015"
            emissiveIntensity={0.5}
          />
        </mesh>

        <mesh
          ref={outerRing}
          position={[0, 0.045, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.02, 0.025, 12, 128]} />
          <meshBasicMaterial color="#FF173E" toneMapped={false} />
        </mesh>

        <mesh
          ref={innerRing}
          position={[0, 0.065, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.72, 0.013, 10, 96]} />
          <meshBasicMaterial color="#F4DDE3" toneMapped={false} />
        </mesh>

        <mesh position={[0, 0.045, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.012, 64]} />
          <meshBasicMaterial
            color="#FF173E"
            transparent
            opacity={0.5}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;

          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.9, 0.035, Math.sin(a) * 0.9]}
            >
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshStandardMaterial
                color="#E5E9EF"
                metalness={1}
                roughness={0.1}
                emissive="#FF173E"
                emissiveIntensity={0.9}
              />
            </mesh>
          );
        })}
      </group>

      <group ref={energy} position={[0, 0.12, 0]}>
        {sparks.map((spark, i) => (
          <group
            key={i}
            position={[
              Math.cos(spark.angle) * spark.radius,
              0,
              Math.sin(spark.angle) * spark.radius,
            ]}
          >
            <mesh>
              <cylinderGeometry args={[0.009, 0.003, spark.height, 6]} />
              <meshBasicMaterial color="#FF244F" toneMapped={false} />
            </mesh>

            <mesh position={[0, spark.height * 0.55, 0]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Connector({
  index,
  focus,
  velocity,
}: {
  index: number;
  focus: React.MutableRefObject<number>;
  velocity: React.MutableRefObject<number>;
}) {
  const arm = useRef<Group>(null);
  const energy = useRef<Mesh>(null);
  const endpoint = useRef<Mesh>(null);

  useFrame((state, dt) => {
    const active = 1 - Math.min(1, Math.abs(index - focus.current));

    if (arm.current) {
      arm.current.scale.x = MathUtils.damp(
        arm.current.scale.x,
        0.5 + active * 0.5 + velocity.current * 0.1,
        6,
        dt
      );
    }

    if (energy.current) {
      const mat = energy.current.material as MeshBasicMaterial;
      mat.opacity = 0.25 + active * 0.65 + velocity.current * 0.1;
    }

    if (endpoint.current) {
      endpoint.current.scale.setScalar(
        0.8 + active * 0.35 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.04
      );
    }
  });

  return (
    <group>
      <group ref={arm} position={[-0.02, 0, -0.08]} scale={[0.5, 1, 1]}>
        <mesh position={[-0.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 1.1, 12]} />
          <meshStandardMaterial color="#AEB8C5" metalness={1} roughness={0.2} />
        </mesh>

        <mesh
          ref={energy}
          position={[-0.55, 0, 0.08]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.008, 0.008, 1.04, 8]} />
          <meshBasicMaterial
            color="#FF173E"
            transparent
            opacity={0.5}
            toneMapped={false}
          />
        </mesh>
      </group>

      <mesh ref={endpoint} position={[-1.12, 0, -0.08]}>
        <octahedronGeometry args={[0.065, 0]} />
        <meshStandardMaterial
          color="#C5CDD7"
          metalness={1}
          roughness={0.2}
          emissive="#E50F2D"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}

function Node({
  index,
  focus,
  motion,
}: {
  index: number;
  focus: React.MutableRefObject<number>;
  motion: Motion;
}) {
  const core = useRef<Mesh>(null);
  const outer = useRef<Mesh>(null);
  const inner = useRef<Mesh>(null);
  const material = useRef<MeshStandardMaterial>(null);

  useFrame((state, dt) => {
    const active = 1 - Math.min(1, Math.abs(index - focus.current));
    const direction = motion.direction.current;
    const velocity = motion.velocity.current;

    if (core.current) {
      core.current.rotation.y += dt * (0.5 + active) * direction;

      core.current.scale.setScalar(
        MathUtils.damp(
          core.current.scale.x,
          0.85 + active * 0.45 + velocity * 0.12,
          7,
          dt
        )
      );
    }

    if (outer.current) outer.current.rotation.z += dt * 0.55 * direction;
    if (inner.current) inner.current.rotation.z -= dt * 0.8 * direction;

    if (material.current) {
      material.current.emissiveIntensity = 0.35 + active * 2 + velocity * 0.45;
    }
  });

  return (
    <group position={[0, -index * GAP, 0]}>
      <Connector index={index} focus={focus} velocity={motion.velocity} />

      <mesh>
        <cylinderGeometry args={[0.35, 0.35, 0.1, 8]} />
        <meshStandardMaterial color="#596575" metalness={1} roughness={0.2} />
      </mesh>

      <mesh ref={core}>
        <octahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial
          ref={material}
          color="#DDE3EB"
          metalness={1}
          roughness={0.18}
          emissive="#E50F2D"
          emissiveIntensity={0.5}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={outer} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.47, 0.014, 10, 64]} />
        <meshStandardMaterial color="#C1CAD5" metalness={1} roughness={0.2} />
      </mesh>

      <mesh ref={inner} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.37, 0.009, 8, 64]} />
        <meshBasicMaterial color="#FF2447" toneMapped={false} />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#FF173E" toneMapped={false} />
      </mesh>
    </group>
  );
}

function TimelineRail({
  count,
  pulse,
}: {
  count: number;
  pulse: React.RefObject<Mesh | null>;
}) {
  const height = Math.max(4, count * GAP + 1);

  return (
    <group>
      <mesh position={[-0.065, 0, -0.14]}>
        <cylinderGeometry args={[0.026, 0.026, height, 12]} />
        <meshStandardMaterial color="#B5BFCC" metalness={1} roughness={0.2} />
      </mesh>

      <mesh position={[0.065, 0, -0.14]}>
        <cylinderGeometry args={[0.026, 0.026, height, 12]} />
        <meshStandardMaterial color="#596473" metalness={1} roughness={0.24} />
      </mesh>

      <mesh position={[0, 0, -0.035]}>
        <cylinderGeometry args={[0.008, 0.008, height - 0.2, 8]} />
        <meshBasicMaterial color="#FF153D" toneMapped={false} />
      </mesh>

      <mesh ref={pulse} position={[0, 0, 0.07]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshBasicMaterial color="#FF2447" toneMapped={false} />
      </mesh>

      {Array.from({ length: count + 1 }).map((_, i) => (
        <mesh key={i} position={[0, -i * GAP + GAP / 2, -0.12]}>
          <boxGeometry args={[0.42, 0.045, 0.09]} />
          <meshStandardMaterial color="#929CAA" metalness={1} roughness={0.24} />
        </mesh>
      ))}
    </group>
  );
}

function Portrait({
  texture,
  photo,
  ring,
}: {
  texture: Texture;
  photo: React.RefObject<Group | null>;
  ring: React.RefObject<Group | null>;
}) {
  return (
    <group>
      <group ref={photo} position={[PHOTO_X, PHOTO_Y, 0]}>
        <mesh>
          <planeGeometry args={[4.5, 6.75]} />
          <meshBasicMaterial
            map={texture}
            transparent
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      </group>

      <group ref={ring} position={[PHOTO_X, PHOTO_Y, -0.5]}>
        <mesh>
          <torusGeometry args={[2.85, 0.012, 8, 128]} />
          <meshStandardMaterial
            color="#AAB4C1"
            metalness={1}
            roughness={0.25}
            emissive="#8A1028"
            emissiveIntensity={0.55}
          />
        </mesh>

        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[2.7, 0.009, 8, 128]} />
          <meshBasicMaterial
            color="#FF1B43"
            transparent
            opacity={0.65}
            toneMapped={false}
          />
        </mesh>

        {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * 2.85,
              Math.sin(angle) * 2.85,
              0,
            ]}
          >
            <octahedronGeometry args={[0.065, 0]} />
            <meshStandardMaterial
              color="#C5CDD7"
              metalness={1}
              roughness={0.2}
              emissive="#E50F2D"
              emissiveIntensity={1}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function JourneyScene({
  scale = 1,
  portrait = false,
}: {
  scale?: number;
  portrait?: boolean;
}) {
  const root = useRef<Group>(null);
  const timeline = useRef<Group>(null);
  const photo = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const pulse = useRef<Mesh>(null);

  const focus = useRef(0);
  const direction = useRef(1);
  const velocity = useRef(0);
  const previousProgress = useRef(0);

  useStageVisible(root, 4);

  const texture = useTexture('/images/ehtisham-editorial.png') as Texture;
  texture.colorSpace = 'srgb';
  texture.needsUpdate = true;

  const count = journey.length;

  useFrame((state, dt) => {
    const reveal = smooth(0.05, 0.9, proximity(4));
    const progress = scrollState.local[4];
    const delta = progress - previousProgress.current;

    if (Math.abs(delta) > 0.00001) {
      direction.current = delta > 0 ? 1 : -1;
    }

    velocity.current = MathUtils.damp(
      velocity.current,
      Math.min(1, Math.abs(delta) * 100),
      5,
      dt
    );

    previousProgress.current = progress;

    const target = Math.max(0, Math.min(count - 1, progress * count - 0.5));

    focus.current = MathUtils.damp(focus.current, target, 5, dt);

    if (timeline.current) {
      timeline.current.position.y = MathUtils.damp(
        timeline.current.position.y,
        focus.current * GAP,
        5,
        dt
      );
    }

    if (pulse.current) {
      pulse.current.position.y = -focus.current * GAP;
      pulse.current.scale.setScalar(1 + velocity.current * 0.8);
    }

    if (photo.current) {
      photo.current.rotation.y = MathUtils.damp(
        photo.current.rotation.y,
        scrollState.pointer.x * 0.12 + (1 - reveal) * 0.2,
        4,
        dt
      );

      photo.current.rotation.x = MathUtils.damp(
        photo.current.rotation.x,
        -scrollState.pointer.y * 0.07,
        4,
        dt
      );

      photo.current.position.y =
        PHOTO_Y + Math.sin(state.clock.elapsedTime * 0.7) * 0.035;

      photo.current.scale.setScalar((0.7 + 0.3 * reveal) * 1.04);
    }

    if (ring.current) {
      ring.current.rotation.z += dt * 0.12 * direction.current;
      ring.current.scale.setScalar(1 + velocity.current * 0.025);
    }
  });

  return (
    <group ref={root} scale={scale}>
      <RedAtmosphere />

      {/* Portrait and pedestal move and scale together */}
      <group position={[0, 0.12, -0.3]} scale={0.82}>
        <ModelShine />

        <Portrait
          texture={texture}
          photo={photo}
          ring={ring}
        />

        <LightningPedestal />
      </group>

      {/* Timeline remains at its original size and position */}
      <group position={[portrait ? 1.9 : 2.5, 0, 0]}>
        <TimelineRail count={count} pulse={pulse} />

        <group ref={timeline}>
          {journey.map((_, index) => (
            <Node
              key={index}
              index={index}
              focus={focus}
              motion={{ direction, velocity }}
            />
          ))}
        </group>
      </group>
    </group>
  );
}
