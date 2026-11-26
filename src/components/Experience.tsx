'use client';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import SmoothScroll from './providers/SmoothScroll';
import Cursor from './ui/Cursor';
import Nav from './ui/Nav';
import Loader from './ui/Loader';
import Hero from './ui/sections/Hero';
import About from './ui/sections/About';
import Skills from './ui/sections/Skills';
import Projects from './ui/sections/Projects';
import Journey from './ui/sections/Journey';
import Contact from './ui/sections/Contact';
import { scrollState } from '@/lib/scrollState';
import { ui } from '@/lib/uiStore';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const World = dynamic(() => import('./canvas/World'), { ssr: false });

export default function Experience() {
  const [worldReady, setWorldReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const onReady = useCallback(() => setWorldReady(true), []);

  // global pointer, shared by the 3D scenes (works even when the cursor is over HTML panels)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  // lock scrolling while the loader plays
  useEffect(() => {
    document.documentElement.style.overflow = loaded ? '' : 'hidden';
    if (loaded) {
      ui.set({ loaded: true });
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [loaded]);

  return (
    <SmoothScroll>
      <Cursor />
      <Nav />
      <World onReady={onReady} />
      <main className="relative z-10 pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Journey />
        <Contact />
      </main>
      {!loaded && <Loader worldReady={worldReady} onDone={() => setLoaded(true)} />}
    </SmoothScroll>
  );
}
