'use client';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return; // touch fallback: native pointer
    document.documentElement.classList.add('has-cursor');
    const d = dot.current!;
    const r = ring.current!;
    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dx = gsap.quickTo(d, 'x', { duration: 0.08, ease: 'power3' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.08, ease: 'power3' });
    const rx = gsap.quickTo(r, 'x', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.5, ease: 'power3' });
    let shown = false;
    let overUI = false;
    let over3D = false;
    const apply = () => gsap.to(r, { scale: over3D ? 2.4 : overUI ? 1.7 : 1, duration: 0.3, ease: 'power3.out' });

    const move = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { opacity: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      overUI = !!el?.closest('a,button,input,textarea,[data-magnetic],[data-cursor="hover"]');
      apply();
    };
    const hover3D = (e: Event) => {
      over3D = (e as CustomEvent<boolean>).detail;
      apply();
    };
    const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.2 });
    const enter = () => shown && gsap.to([d, r], { opacity: 1, duration: 0.2 });

    window.addEventListener('pointermove', move);
    window.addEventListener('mouseover', over);
    window.addEventListener('cursor-hover', hover3D);
    document.addEventListener('mouseleave', leave);
    document.addEventListener('mouseenter', enter);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('mouseover', over);
      window.removeEventListener('cursor-hover', hover3D);
      document.removeEventListener('mouseleave', leave);
      document.removeEventListener('mouseenter', enter);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[200] hidden [@media(pointer:fine)]:block">
      <div ref={ring} className="fixed left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-ember/80 text-[8px] font-bold tracking-widest text-ember/90" style={{ boxShadow: '0 0 18px rgba(229,15,45,0.45)' }}>EK</div>
      <div ref={dot} className="fixed left-0 top-0 h-2 w-2 rounded-full bg-ember" style={{ boxShadow: '0 0 12px 3px rgba(229,15,45,0.9)' }} />
    </div>
  );
}
