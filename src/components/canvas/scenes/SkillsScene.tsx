'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { Group, MathUtils, MeshStandardMaterial } from 'three';
import { skills, Skill } from '@/data/skills';
import { makeSkillTexture } from '@/lib/textures';
import { scrollState } from '@/lib/scrollState';
import { ui } from '@/lib/uiStore';
import { setCursorHover } from '@/lib/cursor';
import { proximity, smooth, useStageVisible } from '../useStageVisible';

function Tile({ skill, index, target }: { skill: Skill; index: number; target: [number, number, number] }) {
  const g = useRef<Group>(null);
  const mat = useRef<MeshStandardMaterial>(null);
  const hovered = useRef(false);
  const h = useRef(0);
  const label = useMemo(() => makeSkillTexture(skill.abbr, skill.name), [skill]);
  // deterministic "fly-in" direction per tile
  const off = useMemo<[number, number, number]>(
    () => [((index * 37) % 7) - 3, ((index * 53) % 5) - 2, -9 - (index % 3) * 2],
    [index]
  );

  useFrame((s, dt) => {
    const grp = g.current;
    if (!grp) return;
    const t = s.clock.elapsedTime;
    const e = smooth(0.0, 1.0, Math.min(1, proximity(2) * 1.7 - index * 0.035));
    h.current = MathUtils.damp(h.current, hovered.current ? 1 : 0, 9, dt);
    const k = 1 - e;
    grp.position.set(
      target[0] + off[0] * k * 2.2,
      target[1] + off[1] * k * 2.2 + Math.sin(t * 0.9 + index) * 0.1,
      target[2] + off[2] * k + h.current * 0.7
    );
    grp.rotation.y = scrollState.pointer.x * 0.35 + k * 2.6 + h.current * Math.sin(t * 2) * 0.05;
    grp.rotation.x = -scrollState.pointer.y * 0.25 + k * 1.2;
    grp.scale.setScalar((0.2 + 0.8 * e) * (1 + h.current * 0.14));
    if (mat.current) mat.current.emissiveIntensity = h.current * 1.1;
  });

  return (
    <group
      ref={g}
      onPointerOver={(e) => {
        e.stopPropagation();
        hovered.current = true;
        ui.set({ hoveredSkill: skill.name });
        setCursorHover(true);
      }}
      onPointerOut={() => {
        hovered.current = false;
        if (ui.get().hoveredSkill === skill.name) ui.set({ hoveredSkill: null });
        setCursorHover(false);
      }}
    >
      <mesh>
        <boxGeometry args={[1.7, 1.7, 0.3]} />
        <meshStandardMaterial ref={mat} color="#121010" metalness={0.85} roughness={0.28} emissive="#E50F2D" emissiveIntensity={0} />
        <Edges color="#FF1F42" threshold={15} />
      </mesh>
      <mesh position={[0, 0, 0.16]}>
        <planeGeometry args={[1.58, 1.58]} />
        <meshBasicMaterial map={label} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function SkillsScene({ scale = 1, portrait = false }: { scale?: number; portrait?: boolean }) {
  const root = useRef<Group>(null);
  useStageVisible(root, 2);
  const cols = portrait ? 3 : 4;
  const rows = Math.ceil(skills.length / cols);
  const sp = portrait ? 1.95 : 2.05;
  const targets = useMemo(
    () =>
      skills.map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        return [(c - (cols - 1) / 2) * sp, ((rows - 1) / 2 - r) * sp * 0.98, Math.sin(i * 1.7) * 0.5] as [number, number, number];
      }),
    [cols, rows, sp]
  );
  return (
    <group ref={root} scale={scale}>
      {skills.map((s, i) => (
        <Tile key={s.name} skill={s} index={i} target={targets[i]} />
      ))}
    </group>
  );
}
