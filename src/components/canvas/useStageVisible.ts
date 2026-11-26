import { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { scrollState } from '@/lib/scrollState';

/** Hides a scene's group when the camera is far from it (cheap culling). */
export function useStageVisible(ref: RefObject<Group | null>, index: number, range = 1.6) {
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const v = Math.abs(scrollState.stage - index) < range;
    if (g.visible !== v) g.visible = v;
  });
}

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** 1 when the camera sits on scene `i`, 0 when one stage away. */
export const proximity = (i: number) => Math.max(0, 1 - Math.abs(scrollState.stage - i));
