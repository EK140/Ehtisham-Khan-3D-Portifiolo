
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import {
  Group,
  MathUtils,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from 'three';

import { type Project, projects } from '@/data/projects';
import { makeProjectTexture } from '@/lib/textures';
import { goToSectionProgress, scrollState } from '@/lib/scrollState';
import { ui } from '@/lib/uiStore';
import { setCursorHover } from '@/lib/cursor';
import { proximity, smooth, useStageVisible } from '../useStageVisible';

const ASPECT = 1.6;

/* -------------------------------------------------------
   BACKGROUND ATMOSPHERE
------------------------------------------------------- */

function ProjectAtmosphere() {
  const ringOne = useRef<Group>(null);
  const ringTwo = useRef<Group>(null);
  const ringThree = useRef<Group>(null);
  const shapes = useRef<Group>(null);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;

    if (ringOne.current) {
      ringOne.current.rotation.z += dt * 0.075;
      ringOne.current.rotation.x = Math.sin(t * 0.25) * 0.12;
    }

    if (ringTwo.current) {
      ringTwo.current.rotation.y -= dt * 0.065;
      ringTwo.current.rotation.z = Math.cos(t * 0.2) * 0.15;
    }

    if (ringThree.current) {
      ringThree.current.rotation.x += dt * 0.045;
      ringThree.current.rotation.z -= dt * 0.055;
    }

    if (shapes.current) {
      shapes.current.rotation.y += dt * 0.035;
      shapes.current.position.y = Math.sin(t * 0.35) * 0.12;
    }
  });

  return (
    <group position={[0, 0, -5]}>
      {/* Large left metallic ring */}
      <group ref={ringOne} position={[-5.3, 1.1, -1]}>
        <mesh>
          <torusGeometry args={[1.25, 0.012, 8, 100]} />
          <meshBasicMaterial
            color="#e11d48"
            transparent
            opacity={0.36}
          />
        </mesh>

        <mesh rotation={[0.5, 0.3, 0]}>
          <torusGeometry args={[1.55, 0.006, 8, 100]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.14}
          />
        </mesh>

        <mesh rotation={[0.2, 0.7, 0]}>
          <torusGeometry args={[1.8, 0.004, 8, 100]} />
          <meshBasicMaterial
            color="#e11d48"
            transparent
            opacity={0.18}
          />
        </mesh>
      </group>

      {/* Right floating ring */}
      <group ref={ringTwo} position={[5.2, -1.1, -1.5]}>
        <mesh rotation={[0.7, 0.2, 0]}>
          <torusGeometry args={[1.05, 0.012, 8, 100]} />
          <meshBasicMaterial
            color="#fb385b"
            transparent
            opacity={0.3}
          />
        </mesh>

        <mesh rotation={[0.3, 0.8, 0]}>
          <torusGeometry args={[1.35, 0.005, 8, 100]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.13}
          />
        </mesh>
      </group>

      {/* Upper orbital ring */}
      <group ref={ringThree} position={[0, 3.3, -1.8]}>
        <mesh rotation={[0.7, 0.2, 0]}>
          <torusGeometry args={[0.65, 0.008, 8, 80]} />
          <meshBasicMaterial
            color="#e11d48"
            transparent
            opacity={0.22}
          />
        </mesh>
      </group>

      {/* Floating wireframe geometry */}
      <group ref={shapes}>
        <mesh position={[-4.2, -1.8, 0]}>
          <icosahedronGeometry args={[0.38, 1]} />
          <meshBasicMaterial
            color="#e11d48"
            wireframe
            transparent
            opacity={0.28}
          />
        </mesh>

        <mesh position={[4.4, 1.9, -0.5]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshBasicMaterial
            color="#ffffff"
            wireframe
            transparent
            opacity={0.17}
          />
        </mesh>

        <mesh position={[3.7, -2.3, 0]}>
          <icosahedronGeometry args={[0.24, 1]} />
          <meshBasicMaterial
            color="#fb385b"
            wireframe
            transparent
            opacity={0.24}
          />
        </mesh>

        <mesh position={[-3.8, 2.3, -0.5]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshBasicMaterial
            color="#ffffff"
            wireframe
            transparent
            opacity={0.18}
          />
        </mesh>
      </group>

      {/* Floating particles */}
      {Array.from({ length: 35 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.sin(i * 12.3) * 6,
            Math.cos(i * 8.7) * 3.5,
            -1.5 - (i % 5),
          ]}
        >
          <sphereGeometry
            args={[0.018 + (i % 3) * 0.008, 8, 8]}
          />
          <meshBasicMaterial
            color={i % 3 === 0 ? '#fb385b' : '#aaaaaa'}
            transparent
            opacity={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------
   PROJECT TEXTURE
------------------------------------------------------- */

function useProjectTexture(p: Project) {
  const fallback = useMemo(
    () => makeProjectTexture(p.title),
    [p.title]
  );

  const [loaded, setLoaded] = useState<Texture | null>(null);

  useEffect(() => {
    if (!p.image) return;

    let alive = true;
    const loader = new TextureLoader();

    loader.load(
      p.image,
      (t) => {
        if (!alive) {
          t.dispose();
          return;
        }

        t.colorSpace = SRGBColorSpace;
        t.anisotropy = 8;

        const img = t.image as {
          width: number;
          height: number;
        };

        const a = img.width / img.height;

        if (a > ASPECT) {
          t.repeat.x = ASPECT / a;
          t.offset.x = (1 - t.repeat.x) / 2;
        } else {
          t.repeat.y = a / ASPECT;
          t.offset.y = 1 - t.repeat.y;
        }

        setLoaded(t);
      },
      undefined,
      () => {}
    );

    return () => {
      alive = false;
    };
  }, [p.image]);

  return loaded ?? fallback;
}

/* -------------------------------------------------------
   PROJECT CARD
------------------------------------------------------- */

function Card({
  project,
  index,
  actRef,
}: {
  project: Project;
  index: number;
  actRef: MutableRefObject<number>;
}) {
  const g = useRef<Group>(null);
  const screen = useRef<MeshBasicMaterial>(null);
  const frameMaterial = useRef<MeshStandardMaterial>(null);

  const hovered = useRef(false);
  const h = useRef(0);

  const tex = useProjectTexture(project);

  useFrame((s, dt) => {
    const grp = g.current;
    if (!grp) return;

    const t = s.clock.elapsedTime;
    const rel = index - actRef.current;
    const e = smooth(0.05, 0.9, proximity(3));

    h.current = MathUtils.damp(
      h.current,
      hovered.current ? 1 : 0,
      7,
      dt
    );

    const isActive = Math.abs(rel) < 0.5;

    grp.position.x = rel * 6.8;

    grp.position.y =
      0.35 +
      (1 - e) * -5 +
      Math.sin(t * 0.8 + index) * 0.045 +
      h.current * 0.12;

    grp.position.z =
      -Math.abs(rel) * 1.1 -
      (1 - e) * 7 +
      h.current * 0.65;

    grp.rotation.y =
      -rel * 0.28 +
      (isActive ? scrollState.pointer.x * 0.22 : 0) +
      h.current * 0.07;

    grp.rotation.x = isActive
      ? -scrollState.pointer.y * 0.12 - h.current * 0.025
      : 0;

    grp.rotation.z = h.current * 0.012;

    const distanceScale =
      1 - Math.min(1, Math.abs(rel)) * 0.12;

    const revealScale = 0.6 + 0.4 * e;
    const hoverScale = 1 + h.current * 0.065;

    grp.scale.setScalar(
      0.68 * distanceScale * revealScale * hoverScale
    );

    if (screen.current) {
      const brightness =
        1 - Math.min(1, Math.abs(rel)) * 0.35;

      screen.current.color.setScalar(
        brightness * (1 + h.current * 0.13)
      );
    }

    if (frameMaterial.current) {
      frameMaterial.current.emissiveIntensity =
        0.16 + h.current * 0.75;
    }
  });

  return (
    <group
      ref={g}
      onPointerOver={(e) => {
        e.stopPropagation();
        hovered.current = true;
        setCursorHover(true);
      }}
      onPointerOut={() => {
        hovered.current = false;
        setCursorHover(false);
      }}
      onClick={(e) => {
        e.stopPropagation();

        if (ui.get().activeProject !== index) {
          goToSectionProgress(
            3,
            (index + 0.5) / projects.length
          );
        }
      }}
    >
      {/* Outer red metallic frame */}
      <RoundedBox
        args={[5.38, 3.56, 0.2]}
        radius={0.16}
        smoothness={10}
      >
        <meshStandardMaterial
          ref={frameMaterial}
          color="#7f1027"
          metalness={0.95}
          roughness={0.2}
          emissive="#e11d48"
          emissiveIntensity={0.16}
          envMapIntensity={2}
        />
      </RoundedBox>

      {/* Inner black body */}
      <RoundedBox
        args={[5.27, 3.45, 0.22]}
        radius={0.13}
        smoothness={10}
        position={[0, 0, 0.045]}
      >
        <meshStandardMaterial
          color="#101010"
          metalness={0.92}
          roughness={0.23}
          envMapIntensity={2}
        />
      </RoundedBox>

      {/* Project preview */}
      <mesh position={[0, 0.12, 0.17]}>
        <planeGeometry args={[4.98, 3.08]} />
        <meshBasicMaterial
          ref={screen}
          map={tex}
          toneMapped={false}
        />
      </mesh>

      {/* Top status strip */}
      <mesh position={[0, 1.56, 0.19]}>
        <planeGeometry args={[4.98, 0.25]} />
        <meshBasicMaterial
          color="#080808"
          toneMapped={false}
        />
      </mesh>

      <Text
        position={[-2.36, 1.56, 0.21]}
        fontSize={0.09}
        color="#fb7185"
        anchorX="left"
        anchorY="middle"
        letterSpacing={0.12}
      >
        PROJECT / {String(index + 1).padStart(2, '0')}
      </Text>

      <Text
        position={[2.36, 1.56, 0.21]}
        fontSize={0.075}
        color="#888888"
        anchorX="right"
        anchorY="middle"
        letterSpacing={0.1}
      >
        DIGITAL WORK
      </Text>

      {/* Bottom information panel */}
      <mesh position={[0, -1.25, 0.19]}>
        <planeGeometry args={[4.98, 0.58]} />
        <meshBasicMaterial
          color="#080808"
          toneMapped={false}
        />
      </mesh>

      <Text
        position={[-2.28, -1.25, 0.22]}
        fontSize={0.15}
        color="#fb385b"
        anchorX="left"
        anchorY="middle"
        letterSpacing={0.1}
      >
        {String(index + 1).padStart(2, '0')}
      </Text>

      <Text
        position={[-1.76, -1.25, 0.22]}
        fontSize={0.18}
        color="#ffffff"
        anchorX="left"
        anchorY="middle"
        letterSpacing={0.045}
        maxWidth={3.25}
      >
        {project.title.toUpperCase()}
      </Text>

      {/* Red indicator */}
      <mesh position={[2.23, -1.25, 0.22]}>
        <planeGeometry args={[0.24, 0.025]} />
        <meshBasicMaterial
          color="#f43f5e"
          toneMapped={false}
        />
      </mesh>

      {/* Corner accents */}
      <mesh position={[-2.48, 1.72, 0.2]}>
        <planeGeometry args={[0.32, 0.025]} />
        <meshBasicMaterial color="#fb385b" toneMapped={false} />
      </mesh>

      <mesh position={[2.48, -1.72, 0.2]}>
        <planeGeometry args={[0.32, 0.025]} />
        <meshBasicMaterial color="#fb385b" toneMapped={false} />
      </mesh>

      {/* Side details */}
      <mesh position={[-2.65, 0, 0.12]}>
        <planeGeometry args={[0.025, 0.55]} />
        <meshBasicMaterial color="#e11d48" toneMapped={false} />
      </mesh>

      <mesh position={[2.65, 0, 0.12]}>
        <planeGeometry args={[0.025, 0.55]} />
        <meshBasicMaterial color="#e11d48" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------
   MAIN PROJECTS SCENE
------------------------------------------------------- */

export default function ProjectsScene({
  scale = 1,
}: {
  scale?: number;
}) {
  const root = useRef<Group>(null);
  const act = useRef(0);

  useStageVisible(root, 3);

  useFrame((_, dt) => {
    act.current = MathUtils.damp(
      act.current,
      ui.get().activeProject,
      5,
      dt
    );
  });

  return (
    <group ref={root} scale={scale}>
      {/* 3D background elements */}
      <ProjectAtmosphere />

      {/* Project cards */}
      {projects.map((p, i) => (
        <Card
          key={p.id}
          project={p}
          index={i}
          actRef={act}
        />
      ))}
    </group>
  );
}
