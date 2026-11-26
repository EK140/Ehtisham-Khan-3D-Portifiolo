'use client';
import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { getCurves } from '@/lib/path';
import { SECTION_COUNT, scrollState } from '@/lib/scrollState';

/**
 * The cinematic camera. Scroll sets `scrollState.target` (0..5). Every frame we
 * damp towards it, ease each leg so the camera lingers at stops, then sample two
 * spline curves: one for camera position, one for the look-at point.
 */
export default function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const pos = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const reduced = scrollState.reduced;
    const portrait = size.width / size.height < 0.9;
    const { posCurve, lookCurve } = getCurves(portrait);

    scrollState.stage = MathUtils.damp(scrollState.stage, scrollState.target, reduced ? 30 : 3.4, dt);
    scrollState.px = MathUtils.damp(scrollState.px, scrollState.pointer.x, 3, dt);
    scrollState.py = MathUtils.damp(scrollState.py, scrollState.pointer.y, 3, dt);

    const s = Math.min(scrollState.stage, SECTION_COUNT - 1);
    const i = Math.min(Math.floor(s), SECTION_COUNT - 2);
    const f = s - i;
    const fe = f * f * (3 - 2 * f); // ease each leg: slow in, slow out
    const t = (i + fe) / (SECTION_COUNT - 1);

    posCurve.getPoint(t, pos);
    lookCurve.getPoint(t, look);

    let roll = 0;
    let fov = 45;
    if (!reduced) {
      pos.x += scrollState.px * 0.55;
      pos.y += scrollState.py * 0.3;
      look.x += scrollState.px * 0.35;
      roll = Math.sin(fe * Math.PI) * 0.05 * (i % 2 ? -1 : 1);
      fov = 45 + Math.sin(fe * Math.PI) * 9;
    }
    camera.position.copy(pos);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(look);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}
