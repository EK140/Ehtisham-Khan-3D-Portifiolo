'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { isMobileViewport, webglSupported } from '@/lib/device';
import { fontFamilies } from '@/lib/textures';
import CameraRig from './CameraRig';
import Lights from './Lights';
import Particles from './Particles';
import Gates from './Gates';
import HeroScene from './scenes/HeroScene';
import AboutScene from './scenes/AboutScene';
import SkillsScene from './scenes/SkillsScene';
import ProjectsScene from './scenes/ProjectsScene';
import JourneyScene from './scenes/JourneyScene';
import ContactScene from './scenes/ContactScene';
import { CENTERS } from '@/lib/path';

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const { display, body } = fontFamilies();
    const loads = Promise.all([
      document.fonts.load(`700 20px ${display}`),
      document.fonts.load(`800 20px ${display}`),
      document.fonts.load(`600 20px ${body}`),
      document.fonts.load(`700 20px ${body}`),
    ]).catch(() => {});
    Promise.race([loads, new Promise((r) => setTimeout(r, 3000))]).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

/** Fires once everything inside the surrounding <Suspense> (textures) has resolved. */
function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

function Scenes({ mobile }: { mobile: boolean }) {
  const portrait = useThree((s) => s.size.width / s.size.height < 0.9);
  const sc = portrait ? 0.72 : 1;
  const place = (i: number) => CENTERS[i];
  return (
    <>
      <group position={place(0)}>
        <HeroScene scale={sc} />
      </group>
      <group position={place(1)}>
        <AboutScene scale={sc} />
      </group>
      <group position={place(2)}>
        <SkillsScene scale={sc} portrait={portrait} />
      </group>
      <group position={place(3)}>
        <ProjectsScene scale={portrait ? 0.62 : 1} />
      </group>
      <group position={place(4)}>
        <JourneyScene scale={sc} portrait={portrait} />
      </group>
      <group position={place(5)}>
        <ContactScene scale={sc} />
      </group>
      <Gates />
      <Particles count={mobile ? 100 : 320} />
    </>
  );
}

export default function World({ onReady }: { onReady: () => void }) {
  const [supported] = useState(() => webglSupported());
  const mobile = useMemo(() => isMobileViewport(), []);
  const maxDpr = mobile ? 1.25 : 1.75;
  const [dpr, setDpr] = useState(maxDpr);
  const fontsReady = useFontsReady();

  useEffect(() => {
    if (!supported) onReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported]);

  if (!supported) {
    return (
      <div className="fixed inset-0 z-0" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ehtisham-hero.png" alt="" className="h-full w-full object-contain object-right opacity-40" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0" aria-hidden>
      <Canvas
        dpr={dpr}
        camera={{ fov: 45, near: 0.1, far: 260, position: [0, 0.3, 9] }}
        gl={{ antialias: !mobile, powerPreference: 'high-performance', alpha: false }}
      >
        <color attach="background" args={['#080808']} />
        <fog attach="fog" args={['#080808', 14, 62]} />
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} />
        <CameraRig />
        <Suspense fallback={null}>
          {fontsReady && (
            <>
              <Lights />
              <Scenes mobile={mobile} />
              <Ready onReady={onReady} />
            </>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
