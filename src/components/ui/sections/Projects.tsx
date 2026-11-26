
'use client';

import { projects } from '@/data/projects';
import { goToSectionProgress } from '@/lib/scrollState';
import { useUI } from '@/lib/uiStore';

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

export default function Projects() {
  const active = useUI((s) => s.activeProject);
  const p = projects[active];

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = {
    stiffness: 180,
    damping: 22,
    mass: 0.7,
  };

  const rotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [5, -5]),
    springConfig
  );

  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-7, 7]),
    springConfig
  );

  // Moving ambient light position
  const lightX = useTransform(
    mouseX,
    [-0.5, 0.5],
    ['0%', '80%']
  );

  const lightY = useTransform(
    mouseY,
    [-0.5, 0.5],
    ['0%', '80%']
  );

  const go = (i: number) =>
    goToSectionProgress(
      3,
      (Math.max(0, Math.min(projects.length - 1, i)) + 0.5) /
        projects.length
    );

  const handleMouseMove = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();

    mouseX.set(
      (e.clientX - rect.left) / rect.width - 0.5
    );

    mouseY.set(
      (e.clientY - rect.top) / rect.height - 0.5
    );
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const btn =
    'inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300';

  return (
    <section
      id="projects"
      data-section
      className="relative h-[280svh]"
    >
      <div className="sticky top-0 h-[100svh]">
        <div
          data-panel
          className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-4 md:px-14 md:pb-5"
        >
          <motion.div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              rotateX,
              rotateY,
              transformPerspective: 1100,
              transformStyle: 'preserve-3d',
            }}
            whileHover={{
              y: -7,
              scale: 1.012,
            }}
            transition={{
              type: 'spring',
              stiffness: 180,
              damping: 20,
            }}
            className="
              pointer-events-auto relative isolate mx-auto
              flex max-w-4xl flex-col gap-3
              overflow-hidden rounded-2xl
              border border-white/10
              bg-[#090909]/90 p-4
              shadow-[0_0_35px_rgba(225,29,72,0.07)]
              backdrop-blur-xl
              transition-[border-color,box-shadow] duration-500
              hover:border-rose-500/50
              hover:shadow-[0_12px_55px_rgba(225,29,72,0.2)]
              md:flex-row md:items-end md:justify-between
              md:p-5
            "
          >
            {/* Background atmosphere */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl"
            >
              {/* Moving red ambient light */}
              <motion.div
                className="
                  absolute -top-20 h-40 w-40 rounded-full
                  bg-rose-600/15 blur-3xl
                "
                style={{
                  left: lightX,
                  top: lightY,
                }}
              />

              {/* Large 3D orbital ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 35,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="
                  absolute -right-12 -top-28
                  h-64 w-64 rounded-full
                  border border-rose-500/20
                "
                style={{
                  transform: 'rotateX(65deg) rotateY(15deg)',
                }}
              >
                <div className="absolute left-1/2 top-0 h-2 w-2 rounded-full bg-rose-500/60 shadow-[0_0_15px_rgba(225,29,72,0.8)]" />
              </motion.div>

              {/* Second orbital ring */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{
                  duration: 45,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="
                  absolute -right-5 -top-20
                  h-48 w-48 rounded-full
                  border border-white/[0.08]
                "
                style={{
                  transform: 'rotateX(65deg) rotateY(-20deg)',
                }}
              />

              {/* Small floating geometric object */}
              <motion.div
                animate={{
                  y: [0, -9, 0],
                  rotate: [0, 45, 90],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="
                  absolute right-[27%] top-5
                  h-5 w-5 rotate-45
                  border border-rose-400/25
                  bg-rose-500/[0.04]
                "
              />

              {/* Tiny ambient particles */}
              <motion.div
                animate={{
                  y: [0, -12, 0],
                  opacity: [0.2, 0.7, 0.2],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="
                  absolute right-[18%] bottom-5
                  h-1.5 w-1.5 rounded-full
                  bg-rose-400/70
                  shadow-[0_0_12px_rgba(225,29,72,0.8)]
                "
              />

              <motion.div
                animate={{
                  y: [0, 10, 0],
                  opacity: [0.15, 0.55, 0.15],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="
                  absolute right-[10%] top-1/2
                  h-1 w-1 rounded-full bg-white/70
                "
              />

              {/* Subtle background grid */}
              <div
                className="
                  absolute inset-0 opacity-[0.035]
                  [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
                  [background-size:28px_28px]
                "
              />

              {/* Bottom red light line */}
              <div className="
                absolute bottom-0 left-[10%] right-[10%]
                h-px bg-gradient-to-r
                from-transparent via-rose-500/40 to-transparent
              " />
            </div>

            {/* Project information */}
            <div
              key={p.id}
              className="animate-rise relative z-10 max-w-lg"
              style={{ transform: 'translateZ(18px)' }}
            >
              <p className="mb-1.5 text-[10px] font-semibold tracking-[0.3em] text-rose-500">
                MY PROJECT · {String(active + 1).padStart(2, '0')}
              </p>

              <h2 className="font-display text-[clamp(1.25rem,2.3vw,1.8rem)] font-extrabold leading-tight">
                {p.title}
              </h2>

              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                {p.description}
              </p>

              {/* Technologies */}
              <ul
                className="mt-2 flex flex-wrap gap-1.5"
                aria-label="Technologies used"
              >
                {p.tech.map((t) => (
                  <li
                    key={t}
                    className="
                      rounded-full border border-rose-500/40
                      px-2.5 py-1 text-[10px] text-rose-300
                      transition-all duration-300
                      hover:border-rose-400
                      hover:bg-rose-500/10
                      hover:text-white
                    "
                  >
                    {t}
                  </li>
                ))}
              </ul>

              {/* Action buttons */}
              <div className="mt-3 flex flex-wrap gap-2">
                {p.live ? (
                  <a
                    href={p.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-magnetic
                    className={`
                      ${btn}
                      bg-rose-600 text-white
                      shadow-[0_0_20px_rgba(225,29,72,0.3)]
                      hover:-translate-y-1
                      hover:bg-rose-500
                      hover:shadow-[0_0_25px_rgba(225,29,72,0.5)]
                    `}
                  >
                    VISIT WEBSITE

                    <svg
                      className="ml-1.5"
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="M5 11 11 5M6 5h5v5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                ) : (
                  <span
                    className={`
                      ${btn}
                      cursor-default border border-white/15
                      text-white/40
                    `}
                    title="Add a live URL in src/data/projects.ts"
                  >
                    WEBSITE LINK COMING SOON
                  </span>
                )}

                {p.github && (
                  <a
                    href={p.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`
                      ${btn}
                      border border-white/25
                      hover:-translate-y-1
                      hover:border-rose-500
                      hover:bg-rose-500/10
                      hover:text-rose-400
                    `}
                  >
                    GITHUB
                  </a>
                )}
              </div>
            </div>

            {/* Project navigation */}
            <div
              className="relative z-10 flex items-center gap-3 md:flex-col md:items-end"
              style={{ transform: 'translateZ(25px)' }}
            >
              <span
                className="text-xs tabular-nums text-white/55"
                aria-live="polite"
              >
                {active + 1} of {projects.length}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => go(active - 1)}
                  disabled={active === 0}
                  aria-label="Previous project"
                  className="
                    flex h-9 w-9 items-center justify-center
                    rounded-full border border-white/25
                    transition-all duration-300
                    hover:border-rose-500
                    hover:bg-rose-500/10
                    hover:text-rose-400
                    disabled:opacity-30
                  "
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M10 3 5 8l5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => go(active + 1)}
                  disabled={active === projects.length - 1}
                  aria-label="Next project"
                  className="
                    flex h-9 w-9 items-center justify-center
                    rounded-full border border-white/25
                    transition-all duration-300
                    hover:border-rose-500
                    hover:bg-rose-500/10
                    hover:text-rose-400
                    disabled:opacity-30
                  "
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="m6 3 5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
