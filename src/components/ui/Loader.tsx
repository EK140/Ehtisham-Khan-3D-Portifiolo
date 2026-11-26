
'use client';

import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { prefersReducedMotion } from '@/lib/device';

const IMAGE = '/images/ehtisham-hero.png';

const PHOTO_COLS = 200;
const PHOTO_ROWS = 200;

const EK_COLS = 48;
const EK_ROWS = 30;

type Particle = {
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  color: string;
  size: number;
  start: number;
};

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOut(t: number) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function makeParticles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cols: number,
  rows: number,
  left: number,
  top: number,
  areaWidth: number,
  areaHeight: number,
  text?: string
) {
  const sample = document.createElement('canvas');
  sample.width = cols;
  sample.height = rows;

  const sampleCtx = sample.getContext('2d', {
    willReadFrequently: true,
  });

  if (!sampleCtx) return [];

  if (text) {
    sampleCtx.clearRect(0, 0, cols, rows);
    sampleCtx.fillStyle = '#ffffff';
    sampleCtx.textAlign = 'center';
    sampleCtx.textBaseline = 'middle';

    let fontSize = rows * 0.8;
    sampleCtx.font = `900 ${fontSize}px Arial`;

    while (
      sampleCtx.measureText(text).width > cols * 0.88 &&
      fontSize > 2
    ) {
      fontSize -= 1;
      sampleCtx.font = `900 ${fontSize}px Arial`;
    }

    sampleCtx.fillText(text, cols / 2, rows / 2);
  }

  const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
  const particles: Particle[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const index = (row * cols + col) * 4;
      const alpha = pixels[index + 3];

      if (alpha < 45) continue;

      const x = left + (col + 0.5) * (areaWidth / cols);
      const y = top + (row + 0.5) * (areaHeight / rows);

      const dx = x - (left + areaWidth / 2);
      const dy = y - (top + areaHeight / 2);
      const distance = Math.sqrt(dx * dx + dy * dy) || 1;

      const random = Math.sin(row * 127.1 + col * 311.7) * 43758.5453;
      const variation = random - Math.floor(random);

      particles.push({
        x,
        y,
        fromX: x + (dx / distance) * (250 + variation * 250),
        fromY: y + (dy / distance) * (250 + variation * 250),
        color: (row + col) % 4 === 0 ? '#ED0027' : '#A0A0A0',
        size: Math.max(1.5, areaWidth / cols * 0.72),
        start: variation * 0.5,
      });
    }
  }

  return particles;
}

export default function Loader({
  worldReady,
  onDone,
}: {
  worldReady: boolean;
  onDone: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scanActive, setScanActive] = useState(false);

  const readyRef = useRef(worldReady);
  readyRef.current = worldReady;

  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const { progress } = useProgress();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return;

    let raf = 0;
    let startedAt = 0;
    let finished = false;
    let scanWasActive = false;

    let particlesEK: Particle[] = [];
    let particlesPhoto: Particle[] = [];

    const image = new Image();
    image.src = IMAGE;

    let imageReady = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;

      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const createParticles = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      const ekCanvas = document.createElement('canvas');
      const ekCtx = ekCanvas.getContext('2d');

      if (ekCtx) {
        particlesEK = makeParticles(
          ekCtx,
          w,
          h,
          EK_COLS,
          EK_ROWS,
          w * 0.035,
          h * 0.29,
          w * 0.34,
          h * 0.42,
          'EK'
        );
      }

      const scale = Math.min(
        (w * 0.58) / image.naturalWidth,
        (h * 0.88) / image.naturalHeight
      );

      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;

      const imageLeft = w * 0.40 + (w * 0.60 - imageWidth) / 2;
      const imageTop = (h - imageHeight) / 2;

      const sample = document.createElement('canvas');
      sample.width = PHOTO_COLS;
      sample.height = PHOTO_ROWS;

      const sampleCtx = sample.getContext('2d', {
        willReadFrequently: true,
      });

      if (!sampleCtx) return;

      sampleCtx.clearRect(0, 0, PHOTO_COLS, PHOTO_ROWS);

      sampleCtx.drawImage(
        image,
        0,
        0,
        image.naturalWidth,
        image.naturalHeight,
        0,
        0,
        PHOTO_COLS,
        PHOTO_ROWS
      );

      const data = sampleCtx.getImageData(
        0,
        0,
        PHOTO_COLS,
        PHOTO_ROWS
      ).data;

      particlesPhoto = [];

      for (let row = 0; row < PHOTO_ROWS; row++) {
        for (let col = 0; col < PHOTO_COLS; col++) {
          const index = (row * PHOTO_COLS + col) * 4;
          const alpha = data[index + 3];

          if (alpha < 25) continue;

          const x =
            imageLeft + (col + 0.5) * (imageWidth / PHOTO_COLS);

          const y =
            imageTop + (row + 0.5) * (imageHeight / PHOTO_ROWS);

          const dx = x - (imageLeft + imageWidth / 2);
          const dy = y - (imageTop + imageHeight / 2);
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;

          const random =
            Math.sin(row * 91.7 + col * 213.4) * 43758.5453;

          const variation = random - Math.floor(random);

          const gray = Math.round(
            data[index] * 0.299 +
            data[index + 1] * 0.587 +
            data[index + 2] * 0.114
          );

          particlesPhoto.push({
            x,
            y,
            fromX: x + (dx / distance) * (350 + variation * 450),
            fromY: y + (dy / distance) * (350 + variation * 450),
            color: `rgba(${gray}, ${gray}, ${gray}, ${alpha / 255})`,
            size: Math.max(2, imageWidth / PHOTO_COLS * 0.95),
            start: variation * 0.45,
          });
        }
      }
    };

    image.onload = () => {
      imageReady = true;
      createParticles();
    };

    if (image.complete && image.naturalWidth > 0) {
      imageReady = true;
      createParticles();
    }

    const drawParticles = (
      particles: Particle[],
      time: number,
      assembleStart: number,
      assembleDuration: number,
      exitStart: number,
      exitDuration: number,
      scanY: number,
      scanning: boolean
    ) => {
      particles.forEach((particle) => {
        const localTime = time - assembleStart;

        const progress = Math.max(
          0,
          Math.min(
            1,
            localTime / assembleDuration - particle.start * 0.45
          )
        );

        const assembled = easeOut(progress);

        let x =
          particle.fromX + (particle.x - particle.fromX) * assembled;

        let y =
          particle.fromY + (particle.y - particle.fromY) * assembled;

        let opacity = assembled;

        if (time >= exitStart) {
          const exitProgress = Math.min(
            1,
            (time - exitStart) / exitDuration
          );

          const exit = easeInOut(exitProgress);

          const dx = particle.x - particle.fromX;
          const dy = particle.y - particle.fromY;

          x = particle.x + dx * exit * 1.8;
          y = particle.y + dy * exit * 1.8;
          opacity = 1 - exit;
        }

        if (opacity <= 0.01) return;

        const nearScan = scanning && Math.abs(y - scanY) < 24;

        ctx!.globalAlpha = nearScan
          ? Math.min(1, opacity * 1.7)
          : opacity;

        ctx!.fillStyle = nearScan ? '#FF0E37' : particle.color;

        ctx!.shadowColor = '#ED0027';
        ctx!.shadowBlur = nearScan ? 16 : 0;

        ctx!.fillRect(
          x - particle.size / 2,
          y - particle.size / 2,
          particle.size,
          particle.size
        );

        ctx!.shadowBlur = 0;
      });
    };

    const animate = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      if (!startedAt) {
        if (imageReady && readyRef.current) {
          startedAt = now;
        } else {
          raf = requestAnimationFrame(animate);
          return;
        }
      }

      const time = now - startedAt;

      const ekStart = 0;
      const ekDuration = 1800;
      const photoStart = 350;
      const photoDuration = 1800;

      const exitStart = photoStart + photoDuration + 2000;
      const exitDuration = 1400;

      // One-time scan
      const scanStart = 700;
      const scanDuration = 3000;

      const scanning =
        time >= scanStart &&
        time <= scanStart + scanDuration;

      const scanProgress = Math.max(
        0,
        Math.min(1, (time - scanStart) / scanDuration)
      );

      const scanY = scanProgress * h;

      if (scanning !== scanWasActive) {
        scanWasActive = scanning;
        setScanActive(scanning);
      }

      drawParticles(
        particlesEK,
        time,
        ekStart,
        ekDuration,
        exitStart,
        exitDuration,
        scanY,
        scanning
      );

      drawParticles(
        particlesPhoto,
        time,
        photoStart,
        photoDuration,
        exitStart,
        exitDuration,
        scanY,
        scanning
      );

      // Glowing scan beam
      if (scanning) {
        ctx.save();

        const gradient = ctx.createLinearGradient(
          0,
          scanY - 22,
          0,
          scanY + 22
        );

        gradient.addColorStop(0, 'rgba(237,0,39,0)');
        gradient.addColorStop(0.5, 'rgba(255,15,55,0.85)');
        gradient.addColorStop(1, 'rgba(237,0,39,0)');

        ctx.fillStyle = gradient;
        ctx.shadowColor = '#ED0027';
        ctx.shadowBlur = 25;

        ctx.fillRect(0, scanY - 22, w, 44);

        ctx.restore();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      if (time >= exitStart + exitDuration) {
        if (!finished) {
          finished = true;
          doneRef.current();
        }
        return;
      }

      raf = requestAnimationFrame(animate);
    };

    const minTimer = window.setTimeout(() => {
      if (imageReady && readyRef.current && !startedAt) {
        raf = requestAnimationFrame(animate);
      }
    }, prefersReducedMotion() ? 1200 : 3800);

    const readyInterval = window.setInterval(() => {
      if (imageReady && readyRef.current && !startedAt && !raf) {
        raf = requestAnimationFrame(animate);
      }
    }, 200);

    const onResize = () => {
      resize();
      if (imageReady) createParticles();
    };

    window.addEventListener('resize', onResize);

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(minTimer);
      window.clearInterval(readyInterval);
      window.removeEventListener('resize', onResize);
      image.onload = null;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden bg-[#030303]">

      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse at 18% 42%, rgba(237,0,38,0.17), transparent 42%),
              radial-gradient(ellipse at 82% 55%, rgba(255,1,41,0.13), transparent 45%)
            `,
          }}
        />

        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)
            `,
            backgroundSize: '65px 65px',
            maskImage:
              'radial-gradient(ellipse at center, black, transparent 78%)',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.75) 100%)',
          }}
        />
      </div>

      

      {/* Floating dust */}
      <div className="pointer-events-none absolute inset-0 z-[6] overflow-hidden">
        {Array.from({ length: 18 }, (_, i) => (
          <span
            key={i}
            className="dust-particle"
            style={{
              left: `${(i * 37 + 11) % 100}%`,
              top: `${(i * 53 + 7) % 100}%`,
              animationDelay: `${(i % 7) * -1.4}s`,
              animationDuration: `${8 + (i % 5) * 2}s`,
              opacity: 0.25 + (i % 4) * 0.12,
            }}
          />
        ))}
      </div>

      {/* Particle animation */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-10"
      />

      {/* Center divider */}
      <div
        className="pointer-events-none absolute left-[38%] top-1/2 z-20 h-[55vh] w-[1px] -translate-y-1/2"
        style={{
          background:
            'linear-gradient(transparent, rgba(255,1,41,0.65), rgba(255,255,255,0.25), rgba(255,1,41,0.65), transparent)',
          boxShadow: '0 0 18px rgba(237,0,38,0.35)',
        }}
      />

      {/* Top label */}
      <div className="pointer-events-none absolute left-8 top-8 z-30">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-[#ED0027] shadow-[0_0_12px_#ED0027] animate-pulse" />
          <span className="text-[10px] font-semibold tracking-[0.35em] text-white/65">
            EK / DIGITAL EXPERIENCE
          </span>
        </div>
      </div>

      {/* HUD coordinates */}
      <div className="pointer-events-none absolute right-8 top-8 z-30 text-right font-mono text-[9px] leading-5 tracking-[0.2em] text-white/35">
        <p>
          SYS.STATUS <span className="text-[#ED0029]">ONLINE</span>
        </p>
        <p>RENDER.ENGINE / ACTIVE</p>
        <p>VISUAL.MODE / CINEMATIC</p>
      </div>

      {/* Bottom information */}
      <div className="pointer-events-none absolute bottom-9 left-8 right-8 z-30 flex items-end justify-between">
        <div>
          <p className="text-[9px] tracking-[0.35em] text-white/35">
            PERSONAL PORTFOLIO
          </p>
          <p className="mt-2 text-xs font-medium tracking-[0.28em] text-white/75">
            EHTISHAM KHAN
          </p>
        </div>

        <div className="text-right">
          <p className="mb-2 text-[9px] tracking-[0.3em] text-[#ED0029]/70">
            CREATING EXPERIENCE
          </p>
          <div className="flex items-center justify-end gap-2">
            <span className="h-[3px] w-16 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full w-full origin-left animate-pulse bg-[#ED0027]" />
            </span>
            <span className="text-[9px] font-mono tracking-widest text-white/50">
              EK.001
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
