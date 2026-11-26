
'use client';

import { skills } from '@/data/skills';
import { useUI } from '@/lib/uiStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function Skills() {
  const hovered = useUI((s) => s.hoveredSkill);
  const skill = skills.find((s) => s.name === hovered);

  return (
    <section
      id="skills"
      data-section
      className="relative h-[100svh] overflow-hidden"
    >
      {/* BACKGROUND ATMOSPHERE */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute bottom-[10%] left-[8%] h-72 w-72 rounded-full bg-[#e11d48]/10 blur-[120px]" />
        <div className="absolute right-[8%] top-[12%] h-80 w-80 rounded-full bg-[#be123c]/10 blur-[130px]" />

        <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#e11d48]/40 to-transparent" />

        <div className="absolute left-8 top-8 h-10 w-10 border-l border-t border-[#fb7185]/25" />
        <div className="absolute right-8 top-8 h-10 w-10 border-r border-t border-[#fb7185]/25" />
        <div className="absolute bottom-8 left-8 h-10 w-10 border-b border-l border-[#fb7185]/25" />
        <div className="absolute bottom-8 right-8 h-10 w-10 border-b border-r border-[#fb7185]/25" />
      </div>

      {/* MAIN PANEL */}
      <div
        data-panel
        className="pointer-events-none absolute inset-0 flex items-end px-5 pb-8 md:items-center md:px-14 md:pb-0"
      >
        <motion.div
          initial={{ opacity: 0, x: -35, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="pointer-events-auto relative w-full max-w-[430px] overflow-hidden rounded-2xl border border-[#e11d48]/25 bg-[#090909]/95 shadow-[0_25px_80px_rgba(0,0,0,0.75),0_0_45px_rgba(225,29,72,0.12)] backdrop-blur-2xl"
        >
          {/* TOP LIGHT */}
          <div className="absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-transparent via-[#f43f5e] to-transparent" />

          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 md:px-7">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#f43f5e] shadow-[0_0_12px_#f43f5e]" />

              <span className="font-mono text-[9px] font-bold tracking-[0.28em] text-white/75">
                TECHNICAL PROFILE
              </span>
            </div>

            <span className="font-mono text-[9px] tracking-widest text-white/35">
              EK / 002
            </span>
          </div>

          {/* TITLE */}
          <div className="px-5 pb-5 pt-6 md:px-7">
            <p className="mb-3 font-mono text-[9px] font-bold tracking-[0.3em] text-[#fb7185]">
              MY EXPERTISE
            </p>

            <h2 className="font-display text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.045em] text-white">
              Built with
              <br />
              <span className="bg-gradient-to-r from-[#f43f5e] via-[#fb7185] to-[#e11d48] bg-clip-text text-transparent">
                precision.
              </span>
            </h2>

            <p className="mt-3 max-w-[330px] text-[12px] leading-[1.8] text-white/50">
              Technologies and tools I use to create modern digital
              experiences.
            </p>
          </div>

          {/* ACTIVE SKILL */}
          <div className="mx-5 rounded-xl border border-[#e11d48]/20 bg-gradient-to-br from-[#190d11] via-[#111010] to-[#090909] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:mx-7 md:p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[8px] font-bold tracking-[0.24em] text-white/40">
                SELECTED TECHNOLOGY
              </span>

              <span className="flex items-center gap-1.5 font-mono text-[8px] text-[#fb7185]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f43f5e] shadow-[0_0_8px_#f43f5e]" />
                LIVE
              </span>
            </div>

            <div aria-live="polite" className="min-h-[90px]">
              <AnimatePresence mode="wait">
                {skill ? (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, y: 12, filter: 'blur(5px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                    transition={{ duration: 0.3 }}
                  >
                    <h3 className="text-2xl font-extrabold tracking-tight text-white">
                      {skill.name}
                    </h3>

                    <p className="mt-2 text-[12px] leading-[1.7] text-white/60">
                      {skill.blurb}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="default"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <h3 className="text-xl font-bold text-white/80">
                      Explore my stack
                    </h3>

                    <p className="mt-2 text-[12px] leading-relaxed text-white/50">
                      Hover or tap a 3D skill tile to explore the
                      technologies I work with.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* FOOTER */}
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] bg-black/30 px-5 py-3 md:px-7">
            <span className="font-mono text-[7px] tracking-[0.2em] text-white/30">
              EHTISHAM KHAN / SKILLS
            </span>

            <span className="font-mono text-[8px] tracking-widest text-[#fb7185]/70">
              2026 ©
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
