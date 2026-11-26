
'use client';

import { useEffect, useRef, useState } from 'react';
import ContactForm from '../ContactForm';
import { site } from '@/data/site';

const FIRST_NAME_CHARS = ['E', 'H', 'T', 'I', 'S', 'H', 'A', 'M'];
const LAST_NAME_CHARS = ['K', 'H', 'A', 'N'];

function Contact3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0, active: false });
  const currentRef = useRef({ x: 0, y: 0, z: 0, phase: 0 });

  const [pose, setPose] = useState({
    x: 0,
    y: 0,
    z: 0,
    phase: 0,
    active: false,
  });

  useEffect(() => {
    const updatePointer = (clientX: number, clientY: number) => {
      const el = stageRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;

      const inside =
        clientX >= rect.left - 60 &&
        clientX <= rect.right + 60 &&
        clientY >= rect.top - 60 &&
        clientY <= rect.bottom + 60;

      if (inside) {
        targetRef.current = {
          x: Math.max(-1, Math.min(1, nx)),
          y: Math.max(-1, Math.min(1, ny)),
          active: true,
        };
      } else {
        targetRef.current.active = false;
      }
    };

    const onMove = (event: PointerEvent) => {
      updatePointer(event.clientX, event.clientY);
    };

    const onLeave = () => {
      targetRef.current.active = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', onLeave);

    let rafId = 0;
    let lastUpdate = 0;
    const start = performance.now();

    const animate = (now: number) => {
      const t = (now - start) / 1000;
      const { active, x: tx, y: ty } = targetRef.current;

      const goalX = active ? tx : Math.sin(t * 0.7) * 0.42;
      const goalY = active ? ty : Math.cos(t * 0.55) * 0.34;
      const goalZ = active ? tx * 5.5 : Math.sin(t * 0.45) * 2.5;

      const ease = active ? 0.14 : 0.05;

      currentRef.current.x += (goalX - currentRef.current.x) * ease;
      currentRef.current.y += (goalY - currentRef.current.y) * ease;
      currentRef.current.z += (goalZ - currentRef.current.z) * ease;
      currentRef.current.phase = t;

      if (now - lastUpdate > 18) {
        setPose({
          x: currentRef.current.x,
          y: currentRef.current.y,
          z: currentRef.current.z,
          phase: currentRef.current.phase,
          active,
        });
        lastUpdate = now;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  const rotX = -pose.y * 21;
  const rotY = pose.x * 26;
  const rotZ = pose.z;

  const extrusionDepths = Array.from({ length: 16 }, (_, i) => i + 1);
  const sheenPos = 50 + pose.x * 45;

  return (
    <div
      ref={stageRef}
      className="relative flex min-h-[660px] w-full select-none items-center justify-center overflow-visible [perspective:1800px]"
    >
      {/* DARK MONOLITH DIAMOND FRAME */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] border border-[#8f0822]/40 bg-gradient-to-br from-[#1a0106]/65 via-[#070204]/50 to-[#040102]/75 md:h-[380px] md:w-[380px]"
        style={{
          transform: `translate(-50%,-50%) rotate(${45 + pose.x * 8}deg) rotateX(${rotX * 0.6}deg) rotateY(${rotY * 0.6}deg)`,
          boxShadow: '0 0 65px rgba(120,0,22,0.18), inset 0 0 45px rgba(0,0,0,0.65)',
        }}
      />

      {/* CORNER DETAILS */}
      <div className="pointer-events-none absolute inset-6 hidden md:block">
        <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-[#9c0823]/65" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-[#9c0823]/65" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#9c0823]/65" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#9c0823]/65" />
      </div>

      {/* MAIN 3D STAGE */}
      <div
        className="relative z-10 flex w-full max-w-[780px] flex-col items-center justify-center px-3 py-12"
        style={{
          transform: `translate3d(${pose.x * 18}px,${pose.y * 15}px,45px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
          transformStyle: 'preserve-3d',
          transition: pose.active
            ? 'transform 60ms linear'
            : 'transform 180ms ease-out',
          willChange: 'transform',
        }}
      >
        {/* DARK CREST */}
        <div
          className="mb-6 flex items-center gap-3.5 rounded-full border border-[#8f0822]/55 bg-[#090204]/95 px-4 py-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.85)] backdrop-blur-md"
          style={{
            transform: `translate3d(${pose.x * 10}px,${pose.y * 8}px,58px)`,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff2447] shadow-[0_0_14px_#ff1744]" />
          <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.44em] text-[#e6294f] md:text-[9.5px]">
            EXECUTIVE IDENTITY · EK-01
          </span>
        </div>

        {/* SUB-CAPTION */}
        <div
          className="mb-4 text-center"
          style={{
            transform: `translate3d(${pose.x * 13}px,${pose.y * 9}px,68px)`,
          }}
        >
          <p className="font-mono text-[clamp(0.72rem,1.35vw,0.92rem)] font-semibold uppercase tracking-[0.58em] text-[#c41236]">
            PRINCIPAL SYSTEMS ARCHITECT
          </p>
        </div>

        {/* FIRST NAME — DEEP OBSIDIAN + CRIMSON 3D SCULPTURE */}
        <div
          className="relative flex w-full items-center justify-center gap-[0.02em]"
          style={{
            transform: `translate3d(${pose.x * 24}px,${pose.y * 20}px,115px) rotateX(${-pose.y * 9}deg) rotateY(${pose.x * 11}deg)`,
            transformStyle: 'preserve-3d',
            transition: pose.active
              ? 'transform 60ms linear'
              : 'transform 180ms ease-out',
          }}
        >
          {FIRST_NAME_CHARS.map((char, idx) => {
            const centerOffset = idx - (FIRST_NAME_CHARS.length - 1) / 2;
            const waveZ =
              Math.cos(centerOffset * 0.45) * 18 +
              Math.sin(pose.phase * 1.8 + idx * 0.6) * 5;
            const charTiltY = centerOffset * 2.4 + pose.x * 6;

            return (
              <div
                key={`${char}-${idx}`}
                className="relative inline-block"
                style={{
                  transform: `translateZ(${waveZ}px) rotateY(${charTiltY}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {extrusionDepths.map((depth) => (
                  <span
                    key={depth}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 font-display text-[clamp(3.3rem,10.2vw,8.2rem)] font-black leading-[0.92] text-[#1c0006]"
                    style={{
                      transform: `translate3d(${depth * 1.45}px,${depth * 1.95}px,${-depth * 3.5}px)`,
                      opacity: 0.28 + depth * 0.045,
                    }}
                  >
                    {char}
                  </span>
                ))}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 font-display text-[clamp(3.3rem,10.2vw,8.2rem)] font-black leading-[0.92] text-[#8f0420]"
                  style={{ transform: 'translate3d(2px,3.5px,-1px)' }}
                >
                  {char}
                </span>

                <span
                  className="relative block font-display text-[clamp(3.3rem,10.2vw,8.2rem)] font-black leading-[0.92] text-transparent [-webkit-text-stroke:1px_#ff335c]"
                  style={{
                    backgroundImage: `linear-gradient(155deg, #ff5c7c 0%, #b80428 ${sheenPos}%, #1f0007 100%)`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    transform: 'translateZ(20px)',
                    filter:
                      'drop-shadow(0 0 10px rgba(220,10,45,0.42)) drop-shadow(0 16px 30px rgba(0,0,0,0.95))',
                  }}
                >
                  {char}
                </span>
              </div>
            );
          })}
        </div>

        {/* SURNAME */}
        <div
          className="mt-5 flex items-center justify-center gap-5 md:gap-7"
          style={{
            transform: `translate3d(${pose.x * 16}px,${pose.y * 12}px,82px)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent via-[#9e0624] to-[#e61942] md:w-20" />

          <div className="flex items-center gap-3 md:gap-4">
            {LAST_NAME_CHARS.map((char, idx) => (
              <div
                key={`${char}-${idx}`}
                className="relative inline-block"
                style={{
                  transform: `translateZ(${14 + Math.sin(pose.phase * 2 + idx) * 4}px)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-[2.5px] translate-y-[3.5px] font-display text-[clamp(1.45rem,3.6vw,2.55rem)] font-black uppercase text-[#1c0006]"
                >
                  {char}
                </span>
                <span
                  className="relative block bg-gradient-to-b from-[#ff5274] via-[#b80428] to-[#290009] bg-clip-text font-display text-[clamp(1.45rem,3.6vw,2.55rem)] font-black uppercase text-transparent [-webkit-text-stroke:0.7px_#d9123b]"
                  style={{
                    filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.9))',
                  }}
                >
                  {char}
                </span>
              </div>
            ))}
          </div>

          <span className="h-px w-12 bg-gradient-to-l from-transparent via-[#9e0624] to-[#e61942] md:w-20" />
        </div>

        {/* PROFESSION */}
        <div
          className="mt-8 flex flex-col items-center gap-3"
          style={{
            transform: `translate3d(${pose.x * 13}px,${pose.y * 10}px,66px)`,
          }}
        >
          <span className="text-[10.5px] font-bold uppercase tracking-[0.54em] text-[#d9163e]">
            FULL STACK DEVELOPER
          </span>

          <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-[8px] uppercase tracking-[0.28em] text-[#851d34]">
            <span>SYSTEM ARCHITECTURE</span>
            <span className="text-[#d9163e]">◆</span>
            <span>PRODUCT ENGINEERING</span>
            <span className="text-[#d9163e]">◆</span>
            <span>3D INTERFACES</span>
          </div>
        </div>

        {/* STATUS */}
        <div
          className="mt-7 flex items-center gap-2.5 rounded-full border border-[#7d051e]/55 bg-[#080103]/95 px-4 py-1 font-mono text-[8px] uppercase tracking-[0.32em] text-[#9c253f]"
          style={{ transform: 'translateZ(42px)' }}
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff2447] shadow-[0_0_12px_#ff1744]" />
          {pose.active ? '3D GYRO ENGAGED' : 'AUTONOMOUS ORBIT'}
        </div>
      </div>

      {/* CORNER LABELS */}
      <span className="pointer-events-none absolute left-4 top-12 font-mono text-[8px] tracking-[0.32em] text-[#75142b] md:left-8">
        N° 001 / EXECUTIVE MONOLITH
      </span>

      <span className="pointer-events-none absolute bottom-12 right-4 font-mono text-[8px] tracking-[0.32em] text-[#75142b] md:right-8">
        KARACHI · WORLDWIDE
      </span>
    </div>
  );
}

export default function Contact() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pullY, setPullY] = useState(0);
  const [isDraggingRope, setIsDraggingRope] = useState(false);

  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const latestPullRef = useRef(0);

  const socials = site.contact.socials.filter((s) => s.url);

  const handleRopePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDraggingRope(true);
    startYRef.current = e.clientY;
    latestPullRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleRopePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const delta = Math.max(0, Math.min(72, e.clientY - startYRef.current));
    latestPullRef.current = delta;
    setPullY(delta);
  };

  const finishRopePull = () => {
    if (!draggingRef.current) return;
    const pulledEnough = latestPullRef.current >= 16;
    draggingRef.current = false;
    setIsDraggingRope(false);
    latestPullRef.current = 0;
    setPullY(0);

    // Form opens/closes ONLY when the rope is pulled down (not on a plain click)
    if (pulledEnough) {
      setIsFormOpen((prev) => !prev);
    }
  };

  return (
    <section id="contact" data-section className="relative min-h-[100svh]">
      <div
        data-panel
        className="relative z-10 flex min-h-[100svh] items-start px-5 pb-20 pt-36 md:px-10 md:pt-40 lg:px-14"
      >
        <div className="mx-auto grid w-full max-w-[1450px] items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
          {/* LEFT: BUTTON + PROFESSIONAL BRAIDED ROPE BELOW IT */}
          <div className="pointer-events-auto relative w-full">
            <div className="relative overflow-hidden rounded-[28px] border border-[#7a0d23]/45 bg-[#070507]/95 p-6 shadow-[0_30px_110px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-8">
              {/* TOP BOLD LINE */}
              <div className="h-[3px] w-full rounded-full bg-gradient-to-r from-[#5c0415] via-[#ff1e42] to-[#5c0415] shadow-[0_0_16px_rgba(255,30,66,0.55)]" />

              {/* BUTTON BAR */}
              <div className="mt-5 flex w-full items-center justify-between rounded-xl border border-[#9e1031]/55 bg-gradient-to-r from-[#24040b] via-[#3b0713] to-[#24040b] px-5 py-3.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ffd6de]">
                  {isFormOpen ? 'CONTACT FORM OPENED' : 'CONTACT FORM READY'}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#ff5c7c]">
                  PULL ROPE BELOW ↓
                </span>
              </div>

              {/* PROFESSIONAL BRAIDED ROPE BELOW THE BUTTON */}
              <div className="flex flex-col items-center pt-1">
                <div
                  onPointerDown={handleRopePointerDown}
                  onPointerMove={handleRopePointerMove}
                  onPointerUp={finishRopePull}
                  onPointerCancel={finishRopePull}
                  role="slider"
                  aria-label="Pull the rope and open the contact form"
                  aria-valuemin={0}
                  aria-valuemax={72}
                  aria-valuenow={Math.round(pullY)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setIsFormOpen((prev) => !prev);
                    }
                  }}
                  className="group flex cursor-grab flex-col items-center select-none touch-none active:cursor-grabbing"
                >
                  {/* Top Anchor Collar */}
                  <div className="h-2 w-5 rounded-b-sm border-x border-b border-[#ff4d6d]/65 bg-gradient-to-b from-[#6e071c] to-[#260209] shadow-[0_2px_8px_rgba(255,23,68,0.35)]" />

                  {/* Braided Metallic-Crimson Cord */}
                  <div
                    className="relative w-[7px] overflow-hidden rounded-full border border-[#ff4d6d]/35 bg-[#190207]"
                    style={{
                      height: `${54 + pullY}px`,
                      transition: isDraggingRope ? 'none' : 'height 260ms ease-out',
                      boxShadow: '0 0 14px rgba(225,10,48,0.45)',
                    }}
                  >
                    <div
                      className="h-full w-full opacity-95"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(135deg, #ff2a52 0px, #ff2a52 3px, #450310 3px, #450310 6px)',
                      }}
                    />
                  </div>

                  {/* Machined Symbiote-Crimson Pull Ring */}
                  <div
                    className="-mt-1 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#ff3357] bg-gradient-to-b from-[#2b030c] via-[#120105] to-[#050002] text-sm font-black text-[#ff758f] shadow-[0_8px_24px_rgba(225,10,48,0.5),inset_0_0_12px_rgba(255,36,71,0.35)] transition-transform duration-200 group-hover:scale-110 group-hover:border-[#ff758f] group-hover:text-white"
                    style={{
                      transform: `translateY(${pullY * 0.35}px)`,
                      transition: isDraggingRope ? 'none' : 'transform 260ms ease-out',
                    }}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#ff4d6d]/40 font-mono text-xs">
                      ↓
                    </span>
                  </div>
                </div>

                {/* ENGLISH LABEL UNDERNEATH ROPE */}
                <p className="mt-3 text-center font-mono text-[10px] font-semibold tracking-[0.14em] text-[#f2b8c6]">
                  Pull the rope &amp; open the contact form
                </p>
              </div>

              {/* EXPANDABLE CONTACT FORM WITH VENOM-STYLE BUTTON */}
              <div
                id="contact-form-panel"
                aria-hidden={!isFormOpen}
                className="grid transition-[grid-template-rows,opacity,margin] duration-500 ease-in-out"
                style={{
                  gridTemplateRows: isFormOpen ? '1fr' : '0fr',
                  opacity: isFormOpen ? 1 : 0,
                  marginTop: isFormOpen ? '22px' : '0px',
                }}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="rounded-2xl border border-[#8a122a]/45 bg-[#0c0508] p-4 sm:p-5">
                    <div className="mb-4 flex items-center justify-between border-b border-[#6b1022]/35 pb-3">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#ff4769]">
                        Contact Form
                      </span>
                      <span className="font-mono text-[9px] text-[#9e2b43]">
                        EK / 001
                      </span>
                    </div>

                    <div
                      className="
                        [&_label]:mb-2
                        [&_label]:block
                        [&_label]:text-[10px]
                        [&_label]:font-semibold
                        [&_label]:uppercase
                        [&_label]:tracking-[0.12em]
                        [&_label]:text-[#d08a9a]
                        [&_input]:!rounded-xl
                        [&_input]:!border
                        [&_input]:!border-[#76223a]
                        [&_input]:!bg-[#16080f]
                        [&_input]:!px-4
                        [&_input]:!py-3
                        [&_input]:!text-sm
                        [&_input]:!text-[#ffe0e7]
                        [&_input]:!outline-none
                        [&_input]:!transition-all
                        [&_input]:placeholder:!text-[#875063]
                        [&_input]:focus:!border-[#ff315b]
                        [&_input]:focus:!shadow-[0_0_0_3px_rgba(237,49,88,0.14)]
                        [&_textarea]:!rounded-xl
                        [&_textarea]:!border
                        [&_textarea]:!border-[#76223a]
                        [&_textarea]:!bg-[#16080f]
                        [&_textarea]:!px-4
                        [&_textarea]:!py-3
                        [&_textarea]:!text-sm
                        [&_textarea]:!text-[#ffe0e7]
                        [&_textarea]:!outline-none
                        [&_textarea]:placeholder:!text-[#875063]
                        [&_textarea]:focus:!border-[#ff315b]
                        [&_select]:!rounded-xl
                        [&_select]:!border
                        [&_select]:!border-[#76223a]
                        [&_select]:!bg-[#16080f]
                        [&_select]:!px-4
                        [&_select]:!py-3
                        [&_select]:!text-sm
                        [&_select]:!text-[#ffe0e7]
                        [&_select]:focus:!border-[#ff315b]
                        [&_button]:!relative
                        [&_button]:!overflow-hidden
                        [&_button]:!rounded-xl
                        [&_button]:!border
                        [&_button]:!border-[#ff2a52]/75
                        [&_button]:!bg-[linear-gradient(135deg,#050204_0%,#1c0309_45%,#3d0512_75%,#070204_100%)]
                        [&_button]:!px-6
                        [&_button]:!py-3.5
                        [&_button]:!font-mono
                        [&_button]:!text-xs
                        [&_button]:!font-black
                        [&_button]:!uppercase
                        [&_button]:!tracking-[0.24em]
                        [&_button]:!text-[#ffe5ec]
                        [&_button]:!shadow-[0_0_24px_rgba(225,10,48,0.35),inset_0_1px_0_rgba(255,92,124,0.35)]
                        [&_button]:!transition-all
                        [&_button]:!duration-300
                        [&_button]:hover:!-translate-y-0.5
                        [&_button]:hover:!border-[#ff6684]
                        [&_button]:hover:!bg-[linear-gradient(135deg,#120206_0%,#4a0616_45%,#8a0924_75%,#140207_100%)]
                        [&_button]:hover:!text-white
                        [&_button]:hover:!shadow-[0_0_34px_rgba(255,23,68,0.6),inset_0_1px_0_rgba(255,143,163,0.5)]
                        [&_button]:active:!translate-y-0
                      "
                    >
                      <ContactForm />
                    </div>
                  </div>
                </div>
              </div>

              {/* EMAIL */}
              {site.contact.email && (
                <div className="mt-6 border-t border-[#6b1022]/30 pt-4">
                  <a
                    href={`mailto:${site.contact.email}`}
                    className="break-all text-xs text-[#c9798c] transition-colors hover:text-[#ff4769]"
                  >
                    {site.contact.email}
                  </a>
                </div>
              )}

              {/* SOCIALS */}
              {socials.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-magnetic
                      className="rounded-full border border-[#7d152c]/50 bg-[#120509] px-3.5 py-2 text-[10px] font-semibold text-[#c8798b] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#ff315b] hover:bg-[#240610] hover:text-[#ff7892]"
                    >
                      {social.label} ↗
                    </a>
                  ))}
                </div>
              )}

              {/* FOOTER */}
              <div className="mt-6 flex items-center justify-between border-t border-[#6b1022]/30 pt-4">
                <span className="font-mono text-[9px] tracking-[0.15em] text-[#8a3b4e]">
                  PRIVATE &amp; DIRECT
                </span>
                <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#b84c65]">
                  EK / 001
                </span>
              </div>
            </div>

            <p className="mt-4 text-center font-mono text-[10px] tracking-[0.15em] text-[#7c2e41]">
              © {new Date().getFullYear()} EHTISHAM KHAN
            </p>
          </div>

          {/* RIGHT: DARKER & UPGRADED 3D IDENTITY */}
          <div className="relative w-full">
            <Contact3D />
          </div>
        </div>
      </div>
    </section>
  );
}
