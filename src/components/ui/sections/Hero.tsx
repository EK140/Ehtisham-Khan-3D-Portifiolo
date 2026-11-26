
'use client';
import MagneticVenom from './MagneticVenom';
import { useEffect, useState } from 'react';
import { scrollToTarget } from '@/lib/lenisStore';
import { site } from '@/data/site';
import Magnetic from '../Magnetic';


const roles = [
  'FULL STACK DEVELOPER',
  'CREATIVE DEVELOPER',
  'FRONTEND ENGINEER',
  'INTERACTIVE DEVELOPER',
];

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    scrollToTarget(`#${id}`);
  };

  return (
    <section
  id="hero"
  data-section
  className="relative h-[110svh] overflow-hidden"
>
      <style jsx>{`
        @keyframes rolePanelEnter {
          0% {
            opacity: 0;
            transform: perspective(800px) rotateX(-25deg) translateY(12px);
            filter: blur(5px);
          }
          100% {
            opacity: 1;
            transform: perspective(800px) rotateX(0) translateY(0);
            filter: blur(0);
          }
        }

        @keyframes roleCounter {
          from {
            opacity: 0;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes chromeShine {
          0% { background-position: 180% center; }
          100% { background-position: -180% center; }
        }

        @keyframes copperShine {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }

        @keyframes scanSweep {
          0%, 12% {
            transform: translateX(-180%) skewX(-22deg);
            opacity: 0;
          }
          22% { opacity: 0.9; }
          65% { opacity: 0.65; }
          88%, 100% {
            transform: translateX(520%) skewX(-22deg);
            opacity: 0;
          }
        }

        @keyframes beamTravel {
          0% {
            transform: translateX(-120%) scaleX(0.3);
            opacity: 0;
          }
          35% { opacity: 1; }
          75% { opacity: 0.8; }
          100% {
            transform: translateX(260%) scaleX(1);
            opacity: 0;
          }
        }

        @keyframes ambientPulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.65;
            transform: scale(1.12);
          }
        }

        @keyframes particleFloat {
          0% {
            transform: translate3d(0, 0, 0);
            opacity: 0;
          }
          20% { opacity: 0.8; }
          80% { opacity: 0.5; }
          100% {
            transform: translate3d(22px, -75px, 0);
            opacity: 0;
          }
        }

        @keyframes statusPulse {
          0%, 100% {
            box-shadow: 0 0 5px rgba(255,34,69, 0.35);
            opacity: 0.7;
          }
          50% {
            box-shadow: 0 0 16px rgba(255,34,69, 0.9);
            opacity: 1;
          }
        }

        @keyframes lineGlow {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 1; }
        }

        .role-panel {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          min-height: 40px;
          padding: 0 14px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 5px;
          background: rgba(255, 255, 255, 0.025);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .role-panel-enter {
          animation: rolePanelEnter 0.65s cubic-bezier(.16, 1, .3, 1) both;
        }

        .role-indicator {
          width: 2px;
          height: 16px;
          flex-shrink: 0;
          border-radius: 2px;
          background: #FF2245;
          opacity: 0.85;
        }

        .role-counter {
          font-size: 8px;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.35);
          animation: roleCounter 0.5s ease both;
        }

        .chrome-text {
          background: linear-gradient(
            105deg,
            #ffffff 0%,
            #c9c9c9 20%,
            #ffffff 32%,
            #FFBBC6 42%,
            #ffffff 50%,
            #a8a8a8 63%,
            #ffffff 78%,
            #ffffff 100%
          );
          background-size: 260% 100%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: chromeShine 7s linear infinite;
        }

        .copper-text {
          background: linear-gradient(
            105deg,
            #FF2245 0%,
            #FF526E 18%,
            #FFAAB9 32%,
            #ffffff 42%,
            #FF6E86 52%,
            #E71A3A 70%,
            #FF526E 86%,
            #FF2245 100%
          );
          background-size: 260% 100%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: copperShine 6s linear infinite;
          filter: drop-shadow(0 0 16px rgba(255,33,67, 0.14));
        }

        .name-frame {
          position: relative;
          width: fit-content;
          isolation: isolate;
        }

        .name-frame::after {
          content: '';
          position: absolute;
          z-index: 2;
          top: -12%;
          left: 0;
          width: 18%;
          height: 125%;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.08),
            rgba(255, 255, 255, 0.8),
            rgba(255,98,124, 0.35),
            transparent
          );
          filter: blur(5px);
          animation: scanSweep 7s ease-in-out infinite;
        }

        .energy-track {
          position: relative;
          height: 2px;
          width: min(75%, 390px);
          overflow: hidden;
          background: linear-gradient(
            90deg,
            rgba(255,34,69, 0.25),
            rgba(255,34,69, 0.05),
            transparent
          );
        }

        .energy-beam {
          position: absolute;
          inset: 0 auto 0 0;
          width: 35%;
          background: linear-gradient(
            90deg,
            transparent,
            #FF2245,
            #FFC3CE,
            #FF2245,
            transparent
          );
          box-shadow: 0 0 14px rgba(255,34,69, 0.65);
          animation: beamTravel 3.5s ease-in-out infinite;
        }

        .energy-beam-secondary {
          position: absolute;
          top: -1px;
          left: 0;
          width: 18%;
          height: 1px;
          background: #fff;
          filter: blur(1px);
          animation: beamTravel 3.5s ease-in-out infinite;
          animation-delay: 0.45s;
        }

        .ambient-glow {
          animation: ambientPulse 9s ease-in-out infinite;
        }

        .particle {
          animation: particleFloat 7s ease-in-out infinite;
        }

        .status-light {
          animation: statusPulse 2.5s ease-in-out infinite;
        }

        .vertical-glow {
          animation: lineGlow 4s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .role-panel-enter,
          .role-counter,
          .chrome-text,
          .copper-text,
          .name-frame::after,
          .energy-beam,
          .energy-beam-secondary,
          .ambient-glow,
          .particle,
          .status-light,
          .vertical-glow {
            animation: none !important;
          }
        }
      `}</style>

      {/* CINEMATIC BACKGROUND */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <div className="ambient-glow absolute -bottom-48 -left-40 h-[520px] w-[520px] rounded-full bg-[#FF1638]/[0.13] blur-[140px]" />

        <div className="absolute bottom-[12%] left-[18%] h-[280px] w-[280px] rounded-full bg-[#FF3A5A]/[0.055] blur-[110px]" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15" />

        {/* SUBTLE GRID */}
        <div
          className="absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '76px 76px',
            maskImage: 'linear-gradient(90deg, black, transparent 75%)',
            WebkitMaskImage:
              'linear-gradient(90deg, black, transparent 75%)',
          }}
        />

        {/* FLOATING PARTICLES */}
        <span className="particle absolute bottom-[28%] left-[8%] h-1 w-1 rounded-full bg-ember shadow-[0_0_12px_3px_rgba(255,33,67,0.55)]" />

        <span
          className="particle absolute bottom-[42%] left-[27%] h-1 w-1 rounded-full bg-white/70"
          style={{ animationDelay: '1.5s' }}
        />

        <span
          className="particle absolute bottom-[22%] left-[40%] h-1 w-1 rounded-full bg-ember"
          style={{ animationDelay: '2.5s' }}
        />

        <span
          className="particle absolute bottom-[60%] left-[15%] h-1 w-1 rounded-full bg-ember/70"
          style={{ animationDelay: '3.5s' }}
        />

        <span
          className="particle absolute bottom-[35%] left-[48%] h-1 w-1 rounded-full bg-white/50"
          style={{ animationDelay: '2s' }}
        />

        {/* EDGE DETAILS */}
        <div className="vertical-glow absolute bottom-[8%] left-[5.5%] hidden h-[48%] w-px bg-gradient-to-t from-transparent via-ember/40 to-transparent md:block" />

        <div className="absolute bottom-[8%] left-[5.5%] hidden h-px w-16 bg-gradient-to-r from-ember/50 to-transparent md:block" />

        <span className="status-light absolute bottom-[42%] left-[5.2%] hidden h-1.5 w-1.5 rounded-full bg-ember md:block" />

        <div className="absolute bottom-0 left-0 h-px w-[55%] bg-gradient-to-r from-ember/60 via-ember/15 to-transparent" />
      </div>

      {/* HERO CONTENT */}
      <div
        data-panel
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-6 pb-1 md:px-14 md:pb-2 lg:pb-3"
      >
        <div className="pointer-events-auto max-w-[56rem]">

          {/* INTRO */}
          <div className="mb-4 flex items-center gap-3 md:mb-5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-ember opacity-40" />
              <span className="relative h-2 w-2 rounded-full bg-ember shadow-[0_0_12px_rgba(255,33,67,0.9)]" />
            </span>

            <span className="text-[9px] font-semibold uppercase tracking-[0.32em] text-white/55 md:text-[10px]">
              Welcome to my portfolio
            </span>

            <span className="h-px w-12 bg-gradient-to-r from-ember/70 to-transparent" />

            <span className="hidden text-[8px] tracking-[0.2em] text-white/25 sm:inline">
              EST. DIGITAL EXPERIENCE
            </span>
          </div>

          {/* NAME */}
          <div className="relative">
            <p className="mb-2 ml-1 text-[8px] font-medium uppercase tracking-[0.42em] text-white/35 md:text-[9px]">
              THE CREATIVE MIND BEHIND THE CODE
            </p>

            <div className="name-frame">
              <h1 className="font-display text-[clamp(3.2rem,7.5vw,6.8rem)] font-extrabold leading-[0.79] tracking-[-0.085em]">
                <span className="chrome-text block w-fit">
                  EHTISHAM
                </span>

                <span className="copper-text mt-2 block w-fit">
                  KHAN<span className="text-ember">.</span>
                </span>
              </h1>
            </div>

            {/* PRECISION ENERGY UNDERLINE */}
            <div className="energy-track relative mt-5 ml-1">
              <div className="energy-beam" />
              <div className="energy-beam-secondary" />
            </div>
          </div>

          {/* CLEAN ROLE DISPLAY */}
          <div className="mt-5 flex min-h-[44px] items-center md:mt-6">
            <div className="role-panel">
              <span className="role-indicator" />

              <span
                key={roleIndex}
                className="role-panel-enter copper-text whitespace-nowrap font-display text-[10px] font-bold tracking-[0.16em] md:text-xs md:tracking-[0.19em]"
              >
                {roles[roleIndex]}
              </span>

              <span className="h-4 w-px bg-white/10" />

              <span
                key={`counter-${roleIndex}`}
                className="role-counter font-mono"
              >
                0{roleIndex + 1}
                <span className="mx-1 text-ember/70">/</span>
                04
              </span>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div className="mt-3 max-w-[430px] border-l border-ember/50 pl-4 md:mt-4">
            <p className="text-[12px] leading-6 text-white/55 md:text-sm md:leading-7">
              {site.tagline}
            </p>
          </div>


{/* VENOM STYLE BUTTONS */}
<div className="mt-5 flex flex-wrap items-center gap-4 md:mt-6">
  <Magnetic>
    <a
      href="#projects"
      onClick={(e) => go(e, 'projects')}
      className="group relative isolate flex items-center gap-7 overflow-hidden rounded-xl border border-white/20 bg-[#080808] px-7 py-4 text-[9px] font-black tracking-[0.2em] text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] transition-all duration-500 hover:-translate-y-1 hover:border-ember/70 hover:shadow-[0_0_35px_rgba(255,15,48,0.3)]"
    >
      <span className="absolute inset-0 -z-10 bg-gradient-to-br from-white/[0.09] via-transparent to-ember/[0.12]" />

      <span className="absolute -left-20 top-0 -z-10 h-full w-24 rotate-12 bg-white/20 blur-xl transition-all duration-700 group-hover:left-[120%]" />

      <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-ember shadow-[0_0_15px_#FF2245] transition-all duration-500 group-hover:w-full" />

      <span className="relative">EXPLORE MY WORK</span>

      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-ember/40 bg-ember/[0.12] text-lg text-ember transition-all duration-500 group-hover:rotate-45 group-hover:border-ember group-hover:bg-ember group-hover:text-black">
        ↗
      </span>
    </a>
  </Magnetic>

  <Magnetic>
    <a
      href="#contact"
      onClick={(e) => go(e, 'contact')}
      className="group relative isolate flex items-center gap-7 overflow-hidden rounded-xl border border-white/15 bg-[#050505] px-7 py-4 text-[9px] font-black tracking-[0.2em] text-white/80 transition-all duration-500 hover:-translate-y-1 hover:border-white/40 hover:text-white hover:shadow-[0_0_30px_rgba(255,255,255,0.09)]"
    >
      <span className="absolute inset-0 -z-10 bg-gradient-to-br from-white/[0.07] via-transparent to-white/[0.015]" />

      <span className="absolute -left-20 top-0 -z-10 h-full w-24 rotate-12 bg-white/15 blur-xl transition-all duration-700 group-hover:left-[120%]" />

      <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-white transition-all duration-500 group-hover:w-full" />

      <span className="relative">CONTACT ME</span>

      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/[0.05] text-lg transition-all duration-500 group-hover:translate-x-1 group-hover:border-ember/60 group-hover:text-ember">
        →
      </span>
    </a>
  </Magnetic>
</div>


          {/* BOTTOM DETAILS */}
          <div className="mt-5 flex max-w-[570px] items-center gap-5 border-t border-white/10 pt-3 md:mt-6 md:gap-9 md:pt-4">
            <div>
              <p className="text-[8px] font-medium uppercase tracking-[0.23em] text-white/30">
                Location
              </p>

              <p className="mt-1.5 text-[10px] font-semibold tracking-[0.12em] text-white/75">
                PAKISTAN
              </p>
            </div>

            <span className="h-7 w-px bg-white/10" />

            <div>
              <p className="text-[8px] font-medium uppercase tracking-[0.23em] text-white/30">
                Focus
              </p>

              <p className="mt-1.5 text-[10px] font-semibold tracking-[0.12em] text-white/75">
                WEB EXPERIENCES
              </p>
            </div>

            <div className="ml-auto hidden items-center gap-2.5 md:flex">
              <span className="status-light h-1.5 w-1.5 rounded-full bg-ember" />

              <span className="text-[8px] font-semibold tracking-[0.2em] text-white/45">
                AVAILABLE FOR PROJECTS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SCROLL INDICATOR */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-7 right-7 z-10 hidden items-center gap-3 md:flex"
      >
        <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-white/35">
          Scroll to travel
        </span>

        <span className="flex h-9 w-6 items-start justify-center rounded-full border border-white/20 p-1.5">
          <span className="h-2 w-1 rounded-full bg-ember shadow-[0_0_8px_rgba(229,15,45,0.9)]" />
        </span>
      </div>
    </section>
  );
}
