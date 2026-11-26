'use client';
import { ReactNode, useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setLenis } from '@/lib/lenisStore';
import { SECTION_COUNT, computeFromScroll, measureSections, scrollState } from '@/lib/scrollState';
import { ui } from '@/lib/uiStore';
import { projects } from '@/data/projects';
import { journey } from '@/data/journey';
import { prefersReducedMotion } from '@/lib/device';

/**
 * ONE scroll system: Lenis smooths the native scroll, GSAP's ticker drives Lenis,
 * and a single ScrollTrigger turns scroll position into camera stage for the 3D world.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = prefersReducedMotion();
    scrollState.reduced = reduced;

    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      setLenis(lenis);
      lenis.on('scroll', ScrollTrigger.update);
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const sync = () => {
      computeFromScroll(window.scrollY, window.innerHeight);
      const clamp = (v: number, n: number) => Math.max(0, Math.min(n - 1, v));
      ui.set({
        activeSection: Math.round(scrollState.target),
        activeProject: clamp(Math.floor(scrollState.local[3] * projects.length), projects.length),
        activeJourney: clamp(Math.floor(scrollState.local[4] * journey.length), journey.length),
      });
    };
    const onRefresh = () => {
      measureSections();
      sync();
    };

    measureSections();
    sync();
    const st = ScrollTrigger.create({ trigger: document.body, start: 0, end: 'max', onUpdate: sync });
    ScrollTrigger.addEventListener('refresh', onRefresh);

    // Overlay panels arrive and leave in step with the camera travelling between scenes.
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap.utils.toArray<HTMLElement>('[data-section]').forEach((sec, i) => {
        const panel = sec.querySelector<HTMLElement>('[data-panel]');
        if (!panel) return;
        if (i > 0) {
          gsap.fromTo(
            panel,
            { autoAlpha: 0, y: 80 },
            { autoAlpha: 1, y: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 90%', end: 'top 35%', scrub: true } }
          );
        }
        if (i < SECTION_COUNT - 1) {
          gsap.fromTo(
            panel,
            { autoAlpha: 1, y: 0 },
            {
              autoAlpha: 0,
              y: -80,
              ease: 'none',
              immediateRender: false,
              scrollTrigger: { trigger: sec, start: 'bottom 45%', end: 'bottom 5%', scrub: true },
            }
          );
        }
      });
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      clearTimeout(t);
      window.removeEventListener('load', onLoad);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      ctx.revert();
      st.kill();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return <>{children}</>;
}
