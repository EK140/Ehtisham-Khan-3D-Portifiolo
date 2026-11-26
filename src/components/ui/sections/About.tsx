
'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { site } from '@/data/site';
import {
  motion,
  useSpring,
  useMotionTemplate,
} from 'framer-motion';

const PILLARS = [
  {
    id: '01',
    title: 'Full Stack Systems',
    detail: 'Scalable APIs, clean architecture & resilient data flows.',
  },
  {
    id: '02',
    title: 'Interface Craft',
    detail: 'High-contrast UI, fluid motion & razor-sharp hierarchy.',
  },
  {
    id: '03',
    title: 'Performance First',
    detail: 'Sub-100ms interactions, clean code & production speed.',
  },
];

export default function About() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const rotateX = useSpring(0, { stiffness: 180, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 18 });
  const rotateZ = useSpring(0, { stiffness: 150, damping: 20 });
  const scale = useSpring(1, { stiffness: 200, damping: 18 });

  const mouseX = useSpring(50, { stiffness: 180, damping: 20 });
  const mouseY = useSpring(50, { stiffness: 180, damping: 20 });

  const spotlight = useMotionTemplate`
    radial-gradient(
      280px circle at ${mouseX}% ${mouseY}%,
      rgba(255, 255, 255, 0.13),
      rgba(225, 29, 72, 0.10) 45%,
      transparent 78%
    )
  `;

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const px = Math.max(0, Math.min(1, x));
    const py = Math.max(0, Math.min(1, y));

    rotateX.set((0.5 - py) * 25);
    rotateY.set((px - 0.5) * 30);
    rotateZ.set((px - 0.5) * 3);
    scale.set(1.04);

    mouseX.set(px * 100);
    mouseY.set(py * 100);
  };

  const handleCardLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    rotateZ.set(0);
    scale.set(1);
    mouseX.set(50);
    mouseY.set(50);
  };

  return (
    <section
      id="about"
      data-section
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#060607]"
    >
      {/* BACKGROUND */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ perspective: '1200px' }}
      >
        <div className="absolute -left-28 top-12 h-[420px] w-[420px] rounded-full bg-[#e11d48]/15 blur-[130px]" />
        <div className="absolute -right-28 bottom-10 h-[400px] w-[400px] rounded-full bg-[#be123c]/15 blur-[135px]" />

        <div
          className="absolute inset-x-[-20%] bottom-[-25%] h-[65%] opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(244,63,94,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,63,94,0.35) 1px, transparent 1px)',
            backgroundSize: '54px 54px',
            transform: 'rotateX(65deg)',
          }}
        />

        <motion.div
          animate={{ rotateZ: 360 }}
          transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
          style={{ transform: 'rotateX(65deg)' }}
          className="absolute left-[12%] top-[16%] h-[360px] w-[360px] rounded-full border-2 border-[#f43f5e]/25"
        />

        <motion.div
          animate={{ rotateZ: -360 }}
          transition={{ repeat: Infinity, duration: 36, ease: 'linear' }}
          style={{ transform: 'rotateY(55deg)' }}
          className="absolute right-[10%] top-[20%] h-[310px] w-[310px] rounded-full border border-dashed border-[#fb7185]/30"
        />

        <motion.div
          animate={{
            y: [-16, 16, -16],
            rotateX: [0, 360],
            rotateY: [0, 360],
          }}
          transition={{
            y: { repeat: Infinity, duration: 5, ease: 'easeInOut' },
            rotateX: { repeat: Infinity, duration: 14, ease: 'linear' },
            rotateY: { repeat: Infinity, duration: 18, ease: 'linear' },
          }}
          style={{ transformStyle: 'preserve-3d' }}
          className="absolute left-[46%] top-[15%] h-14 w-14 rounded-xl border-2 border-[#f43f5e]/45 bg-[#e11d48]/15 shadow-[0_0_25px_rgba(244,63,94,0.25)]"
        />
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1320px] items-center gap-12 px-6 py-16 md:px-10 lg:grid-cols-[0.86fr_1.14fr] lg:gap-16">

        {/* LEFT - PREMIUM ID CARD */}
        <div className="pointer-events-auto order-2 mx-auto w-full max-w-[355px] pt-[54px] lg:order-1">
          <div className="relative" style={{ perspective: '1100px' }}>

            {/* BLACK LANYARD */}
            <div className="pointer-events-none absolute inset-x-0 top-[-54px] z-20 flex justify-center gap-[88px]">
              {[0, 1].map((n) => (
                <div key={n} className="relative h-[62px] w-[13px]">
                  <div
                    className="h-full w-full rounded-sm border-x border-white/15"
                    style={{
                      background:
                        'repeating-linear-gradient(45deg, #080808 0px, #080808 3px, #242424 3px, #242424 6px)',
                    }}
                  />
                  <div className="absolute inset-y-0 left-[3px] w-px bg-[#e11d48]/70" />
                  <div className="absolute -bottom-1 left-1/2 h-2.5 w-5 -translate-x-1/2 rounded-sm bg-gradient-to-b from-[#d4d4d4] via-[#737373] to-[#262626]" />
                </div>
              ))}
            </div>

            {/* METALLIC CLIP */}
            <div className="pointer-events-none absolute left-1/2 top-[-12px] z-30 flex -translate-x-1/2 flex-col items-center">
              <div className="h-3.5 w-11 rounded-t-md border border-white/30 bg-gradient-to-b from-[#e5e5e5] via-[#777] to-[#292929] shadow-[0_3px_8px_rgba(0,0,0,0.8)]" />
              <div className="h-3 w-6 rounded-b-md border-x border-white/20 bg-gradient-to-r from-[#333] via-[#b3b3b3] to-[#292929]" />
              <div className="mt-[-2px] h-3 w-3 rounded-full border-2 border-[#bdbdbd] bg-[#090909] shadow-[0_0_8px_rgba(255,255,255,0.2)]" />
            </div>

            {/* ID CARD BODY */}
            <motion.div
              ref={cardRef}
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              style={{
                rotateX,
                rotateY,
                rotateZ,
                scale,
                transformStyle: 'preserve-3d',
                transformOrigin: '50% 50%',
                background:
                  'linear-gradient(145deg, #202020 0%, #111111 28%, #090909 70%, #171717 100%)',
                boxShadow:
                  '0 35px 75px -15px rgba(0,0,0,0.95), 0 0 25px -10px rgba(225,29,72,0.3), inset 0 1px 1px rgba(255,255,255,0.22), inset 0 -1px 1px rgba(255,255,255,0.08)',
              }}
              className="relative aspect-[0.68] w-full cursor-grab overflow-hidden rounded-[19px] border border-[#777]/60 active:cursor-grabbing"
            >
              {/* METALLIC EDGE */}
              <div className="pointer-events-none absolute inset-[3px] z-10 rounded-[15px] border border-white/[0.07]" />

              {/* RED ACCENT */}
              <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-[#450b19] via-[#f43f5e] to-[#450b19]" />
              <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-[#e11d48]/70 to-transparent" />

              {/* CORNER DETAILS */}
              <div className="pointer-events-none absolute left-3 top-3 z-10 h-4 w-4 border-l border-t border-[#f43f5e]/70" />
              <div className="pointer-events-none absolute right-3 top-3 z-10 h-4 w-4 border-r border-t border-white/20" />
              <div className="pointer-events-none absolute bottom-3 left-3 z-10 h-4 w-4 border-b border-l border-white/20" />
              <div className="pointer-events-none absolute bottom-3 right-3 z-10 h-4 w-4 border-b border-r border-[#f43f5e]/70" />

              {/* HEADER */}
              <div
                style={{ transform: 'translateZ(25px)' }}
                className="relative z-10 flex items-center justify-between px-5 pb-3 pt-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f43f5e] shadow-[0_0_9px_#f43f5e]" />
                    <p className="font-mono text-[9px] font-bold tracking-[0.25em] text-white">
                      EK / IDENTITY
                    </p>
                  </div>
                  <p className="mt-1 font-mono text-[6.5px] tracking-[0.2em] text-white/40">
                    DIGITAL CREATIVE PROFILE
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-br from-[#333] to-[#090909] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <span className="font-serif text-sm font-bold text-[#fda4af]">
                    EK
                  </span>
                </div>
              </div>

              {/* PORTRAIT FRAME */}
              <div
                style={{ transform: 'translateZ(45px)' }}
                className="relative mx-auto mt-1 h-[47%] w-[78%] overflow-hidden rounded-[9px] border border-white/15 bg-[#080808] shadow-[0_12px_30px_rgba(0,0,0,0.7)]"
              >
                <Image
                  src="/images/about-portrait.png"
                  alt="Ehtisham Khan"
                  fill
                  priority
                  sizes="(max-width: 768px) 75vw, 300px"
                  className="object-contain object-center"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/[0.03]" />
                <div className="pointer-events-none absolute inset-0 border border-white/[0.06]" />

                {/* PHOTO LABEL */}
                <div className="absolute bottom-2 left-2 rounded-sm border border-white/15 bg-black/65 px-2 py-1 backdrop-blur-sm">
                  <span className="font-mono text-[6px] tracking-[0.2em] text-white/80">
                    PORTRAIT / 001
                  </span>
                </div>
              </div>

              {/* IDENTITY DETAILS */}
              <div
                style={{ transform: 'translateZ(32px)' }}
                className="relative z-10 px-5 pb-5 pt-4"
              >
                <div className="flex items-center gap-2">
                  <div className="h-px w-5 bg-[#e11d48]" />
                  <span className="font-mono text-[7px] tracking-[0.25em] text-white/40">
                    PERSONAL IDENTITY
                  </span>
                </div>

                <h3 className="mt-2 bg-gradient-to-r from-white via-[#e5e5e5] to-[#a3a3a3] bg-clip-text text-[1.22rem] font-black tracking-[0.035em] text-transparent">
                  EHTISHAM KHAN
                </h3>

                <p className="mt-1 font-mono text-[8px] font-semibold tracking-[0.23em] text-[#fb7185]">
                  FULL STACK DEVELOPER
                </p>

                <div className="mt-3 flex items-end justify-between border-t border-white/15 pt-3">
                  <div>
                    <p className="font-mono text-[6px] tracking-[0.2em] text-white/40">
                      IDENTIFICATION
                    </p>
                    <p className="mt-1 font-mono text-[9px] font-bold tracking-wider text-white/90">
                      EK-2026-001
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-[6px] tracking-[0.2em] text-white/40">
                      PROFILE STATUS
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#f43f5e] shadow-[0_0_7px_#f43f5e]" />
                      <p className="font-mono text-[8px] font-bold tracking-wider text-[#fda4af]">
                        ACTIVE
                      </p>
                    </div>
                  </div>
                </div>

                {/* BOTTOM MICRO DETAIL */}
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-mono text-[6px] tracking-[0.22em] text-white/25">
                    E.K. / DIGITAL EXPERIENCE
                  </span>
                  <div className="flex gap-[2px]">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                      <span
                        key={n}
                        className={`h-3 w-[2px] ${
                          n % 3 === 0 ? 'bg-[#f43f5e]/80' : 'bg-white/35'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* SPOTLIGHT */}
              <motion.div
                className="pointer-events-none absolute inset-0 z-30"
                style={{ background: spotlight }}
              />

              {/* METALLIC LIGHT SWEEP */}
              <motion.div
                animate={{ x: ['-140%', '240%'] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  repeatDelay: 4,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 z-20 w-[32%] skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/[0.09] to-transparent"
              />
            </motion.div>
          </div>

          <p className="mt-6 text-center font-mono text-[8.5px] tracking-[0.26em] text-[#fb7185]/70">
            MOVE CURSOR FOR 3D INTERACTION
          </p>
        </div>

        {/* RIGHT SIDE - CONTENT */}
        <div className="pointer-events-auto order-1 lg:order-2">

          {/* EYEBROW */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="group mb-4 inline-flex cursor-default items-center gap-3"
          >
            <motion.span
              className="h-[2px] w-9 bg-[#f43f5e]"
              whileHover={{ width: 65 }}
            />
            <span className="font-mono text-[10px] font-bold tracking-[0.3em] text-[#fb7185] transition-colors duration-300 group-hover:text-white">
              ABOUT EHTISHAM KHAN
            </span>
          </motion.div>

          {/* HEADING */}
          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{
              fontFamily: 'var(--font-display, Georgia), Georgia, serif',
            }}
            className="max-w-[600px] cursor-default text-[clamp(2.3rem,4.4vw,4rem)] font-bold leading-[1.05] tracking-[-0.04em] text-white"
          >
            <motion.span className="inline-block" whileHover={{ x: 7 }}>
              Sharp code, bold{' '}
            </motion.span>
            <motion.span
              className="inline-block bg-gradient-to-r from-[#f43f5e] via-[#fb7185] to-[#ff4d6d] bg-clip-text font-serif italic text-transparent"
              whileHover={{ x: 9, scale: 1.02 }}
            >
              red precision.
            </motion.span>
          </motion.h2>

          {/* DESCRIPTION */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15 }}
            whileHover={{ x: 5 }}
            className="mt-4 max-w-[540px] cursor-default text-[14px] leading-[1.8] text-white/70 transition-colors duration-300 hover:text-white"
          >
            I’m{' '}
            <span className="font-semibold text-[#fda4af] underline decoration-[#f43f5e]/60 underline-offset-4 transition-all duration-200 hover:text-white hover:decoration-[#fb7185]">
              Ehtisham Khan
            </span>
            , a Full Stack Developer building clean, fast, and scalable web
            experiences with modern engineering craft.
          </motion.p>

          {/* PILLAR CARDS */}
          <div
            className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
            style={{ perspective: '900px' }}
          >
            {PILLARS.map((item, index) => {
              const hovered = activeId === item.id;

              return (
                <motion.div
                  key={item.id}
                  onMouseEnter={() => setActiveId(item.id)}
                  onMouseLeave={() => setActiveId(null)}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.12 }}
                  whileHover={{
                    y: -10,
                    rotateX: 10,
                    rotateY: -7,
                    scale: 1.04,
                  }}
                  style={{
                    transformStyle: 'preserve-3d',
                    boxShadow: hovered
                      ? '0 20px 40px -12px rgba(244,63,94,0.4)'
                      : '0 0 0 transparent',
                  }}
                  className={`group relative cursor-default overflow-hidden rounded-xl border p-3.5 transition-colors duration-300 ${
                    hovered
                      ? 'border-[#fb7185] bg-[#e11d48]/20'
                      : 'border-[#fb7185]/20 bg-[#12070a]/80'
                  }`}
                >
                  <motion.span
                    animate={{
                      scaleX: hovered ? 1 : 0,
                      opacity: hovered ? 1 : 0,
                    }}
                    className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-[#e11d48] via-[#fb7185] to-transparent"
                  />

                  <div style={{ transform: 'translateZ(25px)' }}>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] font-bold text-[#fb7185]">
                        {item.id}
                      </span>
                      <motion.span
                        animate={{ scale: hovered ? 1.5 : 1 }}
                        className={`h-2 w-2 rounded-full ${
                          hovered
                            ? 'bg-[#ff4d6d] shadow-[0_0_12px_#ff4d6d]'
                            : 'bg-[#fb7185]/35'
                        }`}
                      />
                    </div>

                    <motion.h3
                      animate={{ x: hovered ? 4 : 0 }}
                      className="mt-1 text-[13px] font-bold text-white"
                    >
                      {item.title}
                    </motion.h3>

                    <motion.p
                      animate={{ y: hovered ? 3 : 0 }}
                      className="mt-1 text-[11.5px] leading-snug text-white/60"
                    >
                      {item.detail}
                    </motion.p>
                  </div>

                  <motion.div
                    animate={{ opacity: hovered ? 1 : 0 }}
                    className="pointer-events-none absolute -bottom-12 -right-10 h-28 w-28 rounded-full bg-[#e11d48]/30 blur-2xl"
                  />
                </motion.div>
              );
            })}
          </div>

          {/* SITE FACTS */}
          <div
            className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
            style={{ perspective: '800px' }}
          >
            {site.facts.map((fact, index) => (
              <motion.div
                key={fact.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{
                  y: -7,
                  rotateX: 7,
                  rotateY: 5,
                  scale: 1.03,
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className="group cursor-default rounded-lg border border-[#fb7185]/15 border-l-2 border-l-[#e11d48] bg-[#120609]/75 px-3.5 py-2.5 transition-colors duration-300 hover:border-[#fb7185]/60 hover:bg-[#e11d48]/15 hover:shadow-[0_10px_24px_-10px_rgba(244,63,94,0.38)]"
              >
                <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#fda4af]/70 transition-colors duration-200 group-hover:text-[#fb7185]">
                  {fact.label}
                </p>
                <motion.p
                  whileHover={{ x: 5 }}
                  className="mt-0.5 text-[13px] font-semibold text-white"
                >
                  {fact.value}
                </motion.p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
