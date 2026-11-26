
'use client';

import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { scrollToTarget } from '@/lib/lenisStore';
import { scrollState, SECTION_IDS } from '@/lib/scrollState';

const links = [
  { id: 'hero', label: 'HOME', number: '01' },
  { id: 'about', label: 'ABOUT', number: '02' },
  { id: 'skills', label: 'SKILLS', number: '03' },
  { id: 'projects', label: 'WORK', number: '04' },
  { id: 'journey', label: 'JOURNEY', number: '05' },
  { id: 'contact', label: 'CONTACT', number: '06' },
];

export default function Nav() {
  const [loaded, setLoaded] = useState(false);
  const [cameraStage, setCameraStage] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let frame = 0;

    const updateCameraProgress = () => {
      const next = Math.max(
        0,
        Math.min(SECTION_IDS.length - 1, scrollState.stage)
      );

      setCameraStage((previous) =>
        Math.abs(previous - next) > 0.006 ? next : previous
      );

      frame = window.requestAnimationFrame(updateCameraProgress);
    };

    frame = window.requestAnimationFrame(updateCameraProgress);

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const checkLoaded = () => {
      setLoaded(document.documentElement.style.overflow !== 'hidden');
    };

    checkLoaded();

    const observer = new MutationObserver(checkLoaded);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style'],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const activeIndex = Math.min(
    links.length - 1,
    Math.max(0, Math.round(cameraStage))
  );

  const progress = (cameraStage / (links.length - 1)) * 100;

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setMenuOpen(false);

    window.setTimeout(() => {
      scrollToTarget(`#${id}`);
    }, menuOpen ? 100 : 0);
  };

  return (
    <>
      {/* FLOATING CENTER NAVBAR */}
      <header
        className={`fixed left-1/2 top-5 z-50 w-[calc(100%-28px)] max-w-[1050px] -translate-x-1/2 transition-all duration-1000 sm:top-7 sm:w-[calc(100%-48px)] ${
          loaded
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-5 opacity-0'
        }`}
      >
        <div className="relative flex items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-[#090909]/85 px-4 py-3 shadow-[0_12px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:rounded-full sm:px-6">

          {/* PROFESSIONAL EK BRAND */}
          <a
            href="#hero"
            onClick={(e) => go(e, 'hero')}
            aria-label="Ehtisham Khan - Home"
            className="group flex shrink-0 items-center gap-2.5"
          >
            <span className="group relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-[#FF2C4C]/40 bg-gradient-to-br from-[#29201D] via-[#100D0C] to-black shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_20px_rgba(255,22,57,0.12)] transition-all duration-500 group-hover:border-[#FF2C4C]/80 group-hover:shadow-[0_0_28px_rgba(255,22,57,0.25)]">
              <span className="relative z-10 flex items-center font-black italic tracking-[-0.12em]">
                <span className="text-[19px] text-white">E</span>
                <span className="-ml-0.5 text-[19px] text-[#FF2C4C]">K</span>
              </span>
              <span className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-[#FF2C4C] to-transparent" />
              <span className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-[#FF2C4C]/20 blur-xl" />
            </span>

            <span className="hidden flex-col gap-1 sm:flex">
              <span className="text-[11px] font-black tracking-[0.16em] text-white sm:text-[12px]">
                EHTISHAM KHAN
              </span>
              <span className="text-[7px] font-semibold tracking-[0.2em] text-white/50">
                FULL STACK DEVELOPER
              </span>
            </span>
          </a>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="absolute left-1/2 top-1/2 hidden w-[min(52%,560px)] -translate-x-1/2 -translate-y-1/2 lg:block"
          >
            <div className="relative flex items-center justify-between">
              <div className="absolute left-[5%] right-[5%] top-1/2 h-px -translate-y-1/2 bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#FF1133] to-[#FF4F6B] shadow-[0_0_10px_#FF2243]"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div
                className="pointer-events-none absolute top-1/2 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF2C4C] shadow-[0_0_12px_#FF2243]"
                style={{ left: `${5 + progress * 0.9}%` }}
              />

              {links.map((link, index) => {
                const isActive = activeIndex === index;

                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => go(e, link.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className="group relative z-20 flex items-center justify-center px-1 py-3"
                  >
                    <span
                      className={`text-[9px] font-extrabold tracking-[0.13em] transition-all duration-300 ${
                        isActive
                          ? 'text-[#FF4460]'
                          : 'text-white/65 group-hover:text-white'
                      }`}
                    >
                      {link.label}
                    </span>

                    {isActive && (
                      <span className="absolute -bottom-1 h-[2px] w-4 rounded-full bg-[#FF2C4C] shadow-[0_0_10px_#FF2243]" />
                    )}
                  </a>
                );
              })}
            </div>
          </nav>

          {/* RIGHT CTA */}
          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            <span className="hidden items-center gap-2 xl:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF2C4C] shadow-[0_0_10px_#FF2243]" />
              <span className="text-[8px] font-bold tracking-[0.13em] text-white/50">
                AVAILABLE
              </span>
            </span>

            <a
              href="#contact"
              onClick={(e) => go(e, 'contact')}
              className="group flex items-center gap-2 rounded-full border border-[#FF2C4C]/40 bg-gradient-to-r from-[#FF2243]/15 to-[#FF2243]/[0.04] px-4 py-2.5 text-[9px] font-extrabold tracking-[0.13em] text-[#FF4460] transition-all duration-300 hover:border-[#FF2C4C] hover:bg-[#FF2243] hover:text-black hover:shadow-[0_0_25px_rgba(255,22,57,0.25)]"
            >
              LET'S TALK
              <span className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </a>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 shrink-0 flex-col items-center justify-center gap-[5px] rounded-xl border border-white/15 bg-white/[0.04] transition-colors hover:border-[#FF2C4C]/50 lg:hidden"
          >
            <span
              className={`h-px w-4 bg-[#FF2C4C] transition-transform ${
                menuOpen ? 'translate-y-[3px] rotate-45' : ''
              }`}
            />
            <span
              className={`h-px w-4 bg-white transition-transform ${
                menuOpen ? '-translate-y-[3px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>

        {/* MOBILE PROGRESS */}
        <div className="mx-auto mt-2 flex max-w-[500px] items-center justify-between px-3 lg:hidden">
          <span className="text-[8px] font-bold tracking-[0.18em] text-white/55">
            {links[activeIndex].label}
          </span>

          <div className="mx-4 h-px flex-1 bg-white/15">
            <div
              className="h-full bg-[#FF2C4C] shadow-[0_0_8px_#FF2243]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <span className="text-[8px] font-bold tracking-widest text-[#FF4460]">
            {links[activeIndex].number} / 06
          </span>
        </div>
      </header>

      {/* MOBILE FULLSCREEN MENU */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 flex flex-col justify-center bg-[#070707]/95 px-8 backdrop-blur-2xl transition-all duration-500 lg:hidden ${
          menuOpen
            ? 'visible opacity-100'
            : 'invisible pointer-events-none opacity-0'
        }`}
      >
        <div className="pointer-events-none absolute right-[-100px] top-1/3 h-72 w-72 rounded-full bg-[#FF1133]/15 blur-[100px]" />

        <p className="mb-8 text-[9px] font-bold tracking-[0.35em] text-[#FF2C4C]">
          EK / NAVIGATION
        </p>

        <div className="space-y-5">
          {links.map((link, index) => {
            const isActive = activeIndex === index;

            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                tabIndex={menuOpen ? 0 : -1}
                onClick={(e) => go(e, link.id)}
                className="flex items-center gap-5 border-b border-white/10 pb-4"
              >
                <span
                  className={`text-[10px] font-bold tracking-widest ${
                    isActive ? 'text-[#FF2C4C]' : 'text-white/35'
                  }`}
                >
                  {link.number}
                </span>

                <span
                  className={`text-xl font-extrabold tracking-wide ${
                    isActive ? 'text-[#FF4460]' : 'text-white/80'
                  }`}
                >
                  {link.label}
                </span>

                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#FF2243] shadow-[0_0_10px_#FF2243]" />
                )}
              </a>
            );
          })}
        </div>

        <p className="mt-12 text-[8px] font-semibold tracking-[0.25em] text-white/40">
          NAVIGATE THROUGH MY DIGITAL WORLD
        </p>
      </div>
    </>
  );
}
