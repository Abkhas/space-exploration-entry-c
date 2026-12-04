// STAR CHART — paint.js
// One job: the painted look. Everything here is canvas paint, not flat vector: a
// parchment night sky, nebula washes, grain, and twelve worlds that read as places.
// The background is painted once to an offscreen canvas and reused every frame.

import { mulberry32, range } from './random.js';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// Speckled grain over a surface, so flat fills read as paper, not plastic.
function grain(ctx, width, height, rng, alpha) {
  for (let i = 0; i < width * height / 90; i += 1) {
    const v = rng();
    ctx.fillStyle = v > 0.5
      ? `rgba(255, 240, 200, ${alpha * rng()})`
      : `rgba(0, 0, 10, ${alpha * rng()})`;
    ctx.fillRect(rng() * width, rng() * height, 1 + rng() * 1.6, 1 + rng() * 1.6);
  }
}

// A soft wash of colour, the way a nebula bleeds across old paper.
function wash(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour.replace('A', String(alpha)));
  g.addColorStop(1, colour.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function paintSky(width, height, seed) {
  const rng = mulberry32(seed);
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // The parchment night: deep indigo, warmer at the edges, darker at the heart.
  const base = ctx.createRadialGradient(width * 0.52, height * 0.46, 60, width / 2, height / 2, width * 0.72);
  base.addColorStop(0, '#1b2340');
  base.addColorStop(0.55, '#121830');
  base.addColorStop(1, '#0a0d1d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // Nebula washes, painted in before the stars.
  wash(ctx, width * 0.16, height * 0.2, 340, 'rgba(64, 110, 160, A)', 0.20);
  wash(ctx, width * 0.86, height * 0.78, 380, 'rgba(150, 80, 60, A)', 0.14);
  wash(ctx, width * 0.72, height * 0.12, 300, 'rgba(120, 90, 170, A)', 0.13);
  wash(ctx, width * 0.3, height * 0.9, 300, 'rgba(60, 140, 120, A)', 0.10);

  // Faint constellation threads, so the sky reads as a chart, not a void.
  ctx.strokeStyle = 'rgba(190, 200, 235, 0.10)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    ctx.beginPath();
    let x = rng() * width;
    let y = rng() * height;
    ctx.moveTo(x, y);
    for (let j = 0; j < 3; j += 1) {
      x += range(rng, -120, 120);
      y += range(rng, -90, 90);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Stars: most are dust, a few flare with a cross.
  for (let i = 0; i < 420; i += 1) {
    const x = rng() * width;
    const y = rng() * height;
    const r = range(rng, 0.4, 1.7);
    const a = range(rng, 0.25, 0.95);
    ctx.fillStyle = rng() > 0.85
      ? `rgba(255, 220, 170, ${a})`
      : `rgba(220, 230, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.4 && rng() > 0.5) {
      ctx.strokeStyle = `rgba(230, 235, 255, ${a * 0.5})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x - r * 4, y);
      ctx.lineTo(x + r * 4, y);
      ctx.moveTo(x, y - r * 4);
      ctx.lineTo(x, y + r * 4);
      ctx.stroke();
    }
  }

  // A faint graticule, the cartographer's grid, barely there.
  ctx.strokeStyle = 'rgba(160, 175, 220, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y <= height; y += 80) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  grain(ctx, width, height, rng, 0.05);

  // Vignette: the chart darkens toward the frame, the way old atlases do.
  const vig = ctx.createRadialGradient(width / 2, height / 2, height * 0.42, width / 2, height / 2, width * 0.68);
  vig.addColorStop(0, 'rgba(4, 6, 14, 0)');
  vig.addColorStop(1, 'rgba(4, 6, 14, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
  return canvas;
}

// A halo behind a world: light spilling off painted glass.
export function halo(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.6);
  g.addColorStop(0, colour.replace('A', String(alpha)));
  g.addColorStop(1, colour.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function sphere(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Clip everything after this to the world's disc, until restore().
function clipDisc(ctx, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
}

function craters(ctx, x, y, r, rng, n, dark, light) {
  for (let i = 0; i < n; i += 1) {
    const a = rng() * Math.PI * 2;
    const d = rng() * r * 0.72;
    const cx = x + Math.cos(a) * d;
    const cy = y + Math.sin(a) * d;
    const cr = range(rng, r * 0.08, r * 0.22);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath(); ctx.arc(cx - cr * 0.25, cy - cr * 0.25, cr * 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

function cracks(ctx, x, y, r, rng, n, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.1;
  for (let i = 0; i < n; i += 1) {
    let px = x + range(rng, -r * 0.7, r * 0.7);
    let py = y + range(rng, -r * 0.7, r * 0.7);
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let j = 0; j < 4; j += 1) {
      px += range(rng, -r * 0.4, r * 0.4);
      py += range(rng, -r * 0.4, r * 0.4);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

function bands(ctx, x, y, r, rng, colours) {
  let yy = y - r;
  let i = 0;
  while (yy < y + r) {
    const h = range(rng, r * 0.14, r * 0.3);
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(x - r, yy, r * 2, h);
    yy += h;
    i += 1;
  }
}

// Paint one world at (x, y) with radius r. kind picks the palette and the surface;
// seed keeps every world's face the same from frame to frame.
export function paintWorld(ctx, x, y, r, kind, seed, lit = true) {
  const rng = mulberry32(seed);
  const dim = lit ? 1 : 0.32;
  const glow = (colour, a) => halo(ctx, x, y, r, colour, a * dim);

  switch (kind) {
    case 'ice': {
      glow('rgba(170, 215, 255, A)', 0.5);
      sphere(ctx, x, y, r, [[0, '#eef7ff'], [0.55, '#b9d9f2'], [1, '#5f87ad']]);
      clipDisc(ctx, x, y, r);
      cracks(ctx, x, y, r, rng, 7, 'rgba(90, 140, 185, 0.55)');
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.2, y - r * 0.55, r * 0.7, r * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'ember': {
      glow('rgba(255, 120, 40, A)', 0.65);
      sphere(ctx, x, y, r, [[0, '#ffd9a0'], [0.45, '#e07a2e'], [1, '#5e1f08']]);
      clipDisc(ctx, x, y, r);
      craters(ctx, x, y, r, rng, 6, 'rgba(70, 20, 5, 0.5)', 'rgba(255, 170, 80, 0.35)');
      ctx.fillStyle = 'rgba(255, 90, 20, 0.5)';
      ctx.beginPath(); ctx.ellipse(x + r * 0.15, y + r * 0.3, r * 0.5, r * 0.16, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'ringed': {
      glow('rgba(230, 200, 140, A)', 0.5);
      ctx.strokeStyle = 'rgba(235, 210, 150, 0.85)';
      ctx.lineWidth = r * 0.16;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.5, -0.38, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(190, 160, 100, 0.7)';
      ctx.lineWidth = r * 0.08;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.65, r * 0.42, -0.38, 0, Math.PI * 2); ctx.stroke();
      sphere(ctx, x, y, r, [[0, '#f4e3b2'], [0.5, '#c9a35e'], [1, '#6e4f1e']]);
      clipDisc(ctx, x, y, r);
      bands(ctx, x, y, r, rng, ['rgba(120, 85, 30, 0.35)', 'rgba(240, 220, 170, 0.3)']);
      ctx.restore();
      break;
    }
    case 'banded': {
      glow('rgba(200, 160, 110, A)', 0.4);
      sphere(ctx, x, y, r, [[0, '#e8cfa0'], [0.55, '#b98d54'], [1, '#5f3d1c']]);
      clipDisc(ctx, x, y, r);
      bands(ctx, x, y, r, rng, ['rgba(140, 95, 40, 0.4)', 'rgba(235, 205, 150, 0.35)', 'rgba(90, 55, 25, 0.35)']);
      ctx.restore();
      break;
    }
    case 'ocean': {
      glow('rgba(80, 160, 220, A)', 0.5);
      sphere(ctx, x, y, r, [[0, '#bfe6ff'], [0.5, '#3f7fb8'], [1, '#123a5e']]);
      clipDisc(ctx, x, y, r);
      ctx.fillStyle = 'rgba(30, 120, 90, 0.55)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y + r * 0.1, r * 0.42, r * 0.26, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.45, y - r * 0.35, r * 0.3, r * 0.2, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(x, y, r * (0.35 + i * 0.2), rng() * 2, rng() * 2 + 1.4);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'desert': {
      glow('rgba(230, 170, 90, A)', 0.4);
      sphere(ctx, x, y, r, [[0, '#f2d3a0'], [0.55, '#c99a55'], [1, '#6b4423']]);
      clipDisc(ctx, x, y, r);
      craters(ctx, x, y, r, rng, 4, 'rgba(90, 55, 20, 0.4)', 'rgba(245, 215, 160, 0.3)');
      ctx.strokeStyle = 'rgba(120, 75, 30, 0.45)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x - r, y - r * 0.4 + i * r * 0.4);
        ctx.quadraticCurveTo(x, y - r * 0.7 + i * r * 0.4, x + r, y - r * 0.4 + i * r * 0.4);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'salt': {
      glow('rgba(240, 235, 220, A)', 0.45);
      sphere(ctx, x, y, r, [[0, '#ffffff'], [0.55, '#ddd6c4'], [1, '#8d8574']]);
      clipDisc(ctx, x, y, r);
      cracks(ctx, x, y, r, rng, 9, 'rgba(140, 130, 110, 0.6)');
      ctx.restore();
      break;
    }
    case 'hollow': {
      glow('rgba(180, 170, 200, A)', 0.4);
      sphere(ctx, x, y, r, [[0, '#d8d2e2'], [0.55, '#8d86a3'], [1, '#3c3852']]);
      clipDisc(ctx, x, y, r);
      craters(ctx, x, y, r, rng, 7, 'rgba(40, 35, 60, 0.55)', 'rgba(220, 215, 235, 0.35)');
      ctx.restore();
      break;
    }
    case 'choir': {
      glow('rgba(160, 120, 220, A)', 0.5);
      sphere(ctx, x, y, r, [[0, '#e6dcff'], [0.5, '#8a6fc0'], [1, '#2e1f55']]);
      clipDisc(ctx, x, y, r);
      ctx.strokeStyle = 'rgba(230, 220, 255, 0.6)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i += 1) {
        const sx = x - r * 0.7 + i * r * 0.35;
        ctx.beginPath();
        ctx.moveTo(sx, y + r * 0.6);
        ctx.lineTo(sx + range(rng, -3, 3), y - r * (0.3 + rng() * 0.5));
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'bell': {
      glow('rgba(220, 200, 120, A)', 0.45);
      sphere(ctx, x, y, r, [[0, '#f7ecc0'], [0.55, '#b49a4e'], [1, '#54431a']]);
      clipDisc(ctx, x, y, r);
      ctx.fillStyle = 'rgba(80, 60, 15, 0.5)';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(x - r * 0.4 + i * r * 0.4, y + range(rng, -r * 0.3, r * 0.3), r * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'lantern': {
      glow('rgba(255, 210, 120, A)', lit ? 0.9 : 0.25);
      sphere(ctx, x, y, r, lit
        ? [[0, '#fff6d8'], [0.5, '#f0b95a'], [1, '#7a4a12']]
        : [[0, '#8a7a5a'], [0.55, '#4a4030'], [1, '#171208']]);
      clipDisc(ctx, x, y, r);
      if (lit) {
        ctx.fillStyle = 'rgba(255, 240, 190, 0.85)';
        ctx.beginPath(); ctx.arc(x, y - r * 0.1, r * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 220, 140, 0.7)';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55);
          ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }
    default: { // gate: home berth, blue-green harbour world
      glow('rgba(90, 180, 160, A)', 0.5);
      sphere(ctx, x, y, r, [[0, '#cfeee2'], [0.5, '#4f9a86'], [1, '#173f36']]);
      clipDisc(ctx, x, y, r);
      ctx.fillStyle = 'rgba(220, 190, 110, 0.6)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.2, r * 0.4, r * 0.24, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(240, 220, 170, 0.5)';
      ctx.beginPath(); ctx.ellipse(x + r * 0.4, y + r * 0.35, r * 0.28, r * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
  }

  // The dark night dims a world to a grey ember, never to nothing.
  if (!lit) {
    ctx.fillStyle = 'rgba(8, 8, 18, 0.55)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

// The SS MERIDIAN: a silhouette you know at a glance — a long dart hull, gold trim,
// a lit bridge, and a plume you can see breathing.
export function paintShip(ctx, x, y, angle, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const flick = 0.75 + 0.25 * Math.sin(t * 22) * Math.sin(t * 13 + 1.7);
  const plume = ctx.createLinearGradient(-14, 0, -14 - 26 * flick, 0);
  plume.addColorStop(0, 'rgba(255, 200, 90, 0.9)');
  plume.addColorStop(0.5, 'rgba(255, 120, 40, 0.55)');
  plume.addColorStop(1, 'rgba(255, 80, 20, 0)');
  ctx.fillStyle = plume;
  ctx.beginPath();
  ctx.moveTo(-13, -3.5);
  ctx.lineTo(-14 - 26 * flick, 0);
  ctx.lineTo(-13, 3.5);
  ctx.closePath();
  ctx.fill();
  // Hull.
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(2, -6);
  ctx.lineTo(-12, -5);
  ctx.lineTo(-14, 0);
  ctx.lineTo(-12, 5);
  ctx.lineTo(2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6f3a';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(2, -2.4);
  ctx.lineTo(2, 2.4);
  ctx.closePath();
  ctx.fill();
  // Bridge light.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(8, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Wing fins.
  ctx.strokeStyle = '#b09a62';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, -5);
  ctx.lineTo(-10, -11);
  ctx.moveTo(-2, 5);
  ctx.lineTo(-10, 11);
  ctx.stroke();
  ctx.restore();
}
