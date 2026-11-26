import { CanvasTexture, SRGBColorSpace } from 'three';

export function fontFamilies() {
  const cs = getComputedStyle(document.documentElement);
  return {
    display: cs.getPropertyValue('--font-display').trim() || 'system-ui, sans-serif',
    body: cs.getPropertyValue('--font-body').trim() || 'system-ui, sans-serif',
  };
}

function canvasTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Alpha mask that fades the edges of a photo into the dark world. */
export function makeFeatherTexture() {
  return canvasTex(
    256,
    256,
    (ctx, w, h) => {
      const gx = ctx.createLinearGradient(0, 0, w, 0);
      gx.addColorStop(0, '#000');
      gx.addColorStop(0.1, '#fff');
      gx.addColorStop(0.9, '#fff');
      gx.addColorStop(1, '#000');
      ctx.fillStyle = gx;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'multiply';
      const gy = ctx.createLinearGradient(0, 0, 0, h);
      gy.addColorStop(0, '#000');
      gy.addColorStop(0.03, '#fff');
      gy.addColorStop(0.7, '#fff');
      gy.addColorStop(1, '#000');
      ctx.fillStyle = gy;
      ctx.fillRect(0, 0, w, h);
    },
    false
  );
}

export function makeGlowTexture(rgb: string) {
  return canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, `rgba(${rgb},1)`);
    g.addColorStop(0.35, `rgba(${rgb},0.35)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export function makeGlyphTexture(text: string) {
  const { display } = fontFamilies();
  return canvasTex(1024, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.font = `800 430px ${display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(229,15,45,0.95)';
    ctx.strokeText(text, w / 2, h / 2 + 10);
  });
}

export function makeSkillTexture(abbr: string, name: string) {
  const { display, body } = fontFamilies();
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    const size = abbr.length > 3 ? 56 : abbr.length > 2 ? 72 : 92;
    ctx.font = `700 ${size}px ${display}`;
    ctx.fillText(abbr, w / 2, h / 2 - 14);
    ctx.fillStyle = '#E50F2D';
    ctx.fillRect(w / 2 - 28, h / 2 + 48, 56, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = `600 24px ${body}`;
    ctx.fillText(name, w / 2, h / 2 + 82);
  });
}

export function makeCardTexture() {
  const { display, body } = fontFamilies();
  return canvasTex(720, 380, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 54px ${display}`;
    ctx.fillText('EHTISHAM', 36, 80);
    ctx.fillText('KHAN', 36, 146);
    ctx.fillStyle = '#E50F2D';
    ctx.font = `700 26px ${body}`;
    ctx.fillText('FULL STACK DEVELOPER', 36, 196);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = `600 20px ${body}`;
    ctx.fillText('EK PORTFOLIO PASS', 36, 236);
    // barcode
    let x = 36;
    let seed = 7;
    while (x < w - 36) {
      seed = (seed * 9301 + 49297) % 233280;
      const bw = 2 + Math.floor((seed / 233280) * 5);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(x, 276, bw, 62);
      x += bw + 3 + (seed % 4);
    }
  });
}

export function makeProjectTexture(title: string) {
  const { display, body } = fontFamilies();
  return canvasTex(1000, 625, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0c0c0c');
    g.addColorStop(1, '#27060B');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, 0, w, 54);
    ['#E50F2D', '#FF1F42', '#ffffff'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(30 + i * 26, 27, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = `800 64px ${display}`;
    const words = title.split(' ');
    let line = '';
    let y = 220;
    words.forEach((wd) => {
      const test = line ? `${line} ${wd}` : wd;
      if (ctx.measureText(test).width > w - 120 && line) {
        ctx.fillText(line, 60, y);
        line = wd;
        y += 78;
      } else line = test;
    });
    ctx.fillText(line, 60, y);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    [0.7, 0.5, 0.62].forEach((f, i) => ctx.fillRect(60, y + 60 + i * 34, (w - 120) * f, 12));
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = `600 22px ${body}`;
    ctx.fillText('Screenshot not added yet. Set "image" in src/data/projects.ts', 60, h - 36);
  });
}
