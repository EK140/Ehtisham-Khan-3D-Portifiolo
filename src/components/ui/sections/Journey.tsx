
'use client';

import { journey } from '@/data/journey';
import { useUI } from '@/lib/uiStore';

export default function Journey() {
  const active = useUI((s) => s.activeJourney);
  const m = journey[active];

  const progress = ((active + 1) / journey.length) * 100;

  return (
    <section
      id="journey"
      data-section
      className="relative h-[320svh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          data-panel
          className="pointer-events-none absolute inset-0 flex items-end justify-center px-5 pb-8 md:items-center md:justify-start md:px-14 md:pb-0"
        >
          <div className="journey-card pointer-events-auto relative isolate w-full max-w-[390px] overflow-hidden rounded-2xl border border-[#A91532]/35 bg-[#09070A]/90 p-6 shadow-[0_25px_90px_rgba(0,0,0,0.65),0_0_35px_rgba(229,15,45,0.07)] backdrop-blur-2xl md:p-7">

            {/* Background lighting */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#E50F2D]/[0.12] blur-[85px]" />
              <div className="absolute -bottom-28 -left-24 h-56 w-56 rounded-full bg-[#8F0B25]/[0.12] blur-[80px]" />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.035),transparent_35%,transparent_70%,rgba(229,15,45,0.035))]" />
              <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:34px_34px]" />
            </div>

            {/* Metallic edges */}
            <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-[#FF294D] to-transparent" />
            <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#A91532]/70 to-transparent" />

            {/* Corner details */}
            <div className="absolute left-0 top-0 h-7 w-7 rounded-tl-2xl border-l border-t border-[#FF294D]/70" />
            <div className="absolute right-0 top-0 h-7 w-7 rounded-tr-2xl border-r border-t border-[#FF294D]/70" />
            <div className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-2xl border-b border-l border-[#FF294D]/40" />
            <div className="absolute bottom-0 right-0 h-7 w-7 rounded-br-2xl border-b border-r border-[#FF294D]/40" />

            {/* Header */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex h-7 w-7 items-center justify-center">
                  <div className="absolute inset-0 rotate-45 border border-[#FF294D]/60" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF294D] shadow-[0_0_12px_#FF2447]" />
                </div>

                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-white/65">
                  My Journey
                </p>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em]">
                <span className="text-white/75">
                  {String(active + 1).padStart(2, '0')}
                </span>
                <span className="text-[#FF294D]">/</span>
                <span className="text-white/35">
                  {String(journey.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Active milestone */}
            <div
              key={active}
              className="animate-rise relative mt-7 min-h-[145px]"
            >
              <div className="mb-4 flex items-center gap-2.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2447] opacity-40" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF2447] shadow-[0_0_12px_#FF2447]" />
                </span>

                <span className="text-[9px] font-semibold uppercase tracking-[0.27em] text-[#FF526B]">
                  Journey Milestone
                </span>
              </div>

              <h2 className="font-display bg-gradient-to-b from-white via-white to-[#A7A0A3] bg-clip-text text-[clamp(2rem,3.5vw,2.8rem)] font-bold leading-[1.05] tracking-tight text-transparent">
                {m.title}
              </h2>

              <div className="mt-3 h-[2px] w-12 rounded-full bg-gradient-to-r from-[#FF2447] to-transparent" />

              <p className="mt-4 max-w-[330px] text-[13px] leading-[1.8] text-white/65">
                {m.text}
              </p>
            </div>

            {/* Progress */}
            <div className="relative mt-7">
              <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/[0.09]">
                <div
                  className="relative h-full rounded-full bg-gradient-to-r from-[#8F0B25] via-[#E50F2D] to-[#FF526B] shadow-[0_0_14px_rgba(229,15,45,0.75)] transition-all duration-700 ease-out"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute right-0 top-0 h-full w-8 bg-white/35 blur-[5px]" />
                </div>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/35">
                  Beginning
                </span>
                <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/35">
                  Progress
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="relative mt-6 flex items-center justify-between border-t border-white/[0.09] pt-4">
              <span className="font-mono text-[9px] tracking-[0.18em] text-white/40">
                EK / JOURNEY SYSTEM
              </span>

              <span className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/65">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF2447] shadow-[0_0_10px_#FF2447]" />
                Active
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-0 right-10 h-[2px] w-16 bg-gradient-to-r from-transparent via-[#FF2447] to-transparent opacity-80" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .journey-card {
          animation: cardGlow 5s ease-in-out infinite;
        }

        @keyframes cardGlow {
          0%, 100% {
            box-shadow:
              0 25px 90px rgba(0, 0, 0, 0.65),
              0 0 25px rgba(229, 15, 45, 0.045);
          }

          50% {
            box-shadow:
              0 25px 90px rgba(0, 0, 0, 0.65),
              0 0 38px rgba(229, 15, 45, 0.12);
          }
        }
      `}</style>
    </section>
  );
}
