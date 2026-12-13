// Fish are drawn from their species parameters: body depth and snout shape,
// tail fork, fin colour and pattern (bars, spots, bands, koi patches,
// sturgeon plates, catfish whiskers, an eel's ribbon body). The same
// painter serves the underwater shadow, the leap and the catch card.

import { SPECIES } from './config.js';

function bodyPath(ctx, len, depth, snout) {
  const h = len * depth;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);                                   // nose
  ctx.quadraticCurveTo(len * (0.5 - snout * 0.22), -h * 0.62, len * 0.08, -h * 0.52);
  ctx.quadraticCurveTo(-len * 0.28, -h * 0.42, -len * 0.42, -h * 0.14); // back to tail peduncle
  ctx.lineTo(-len * 0.42, h * 0.14);
  ctx.quadraticCurveTo(-len * 0.2, h * 0.46, len * 0.1, h * 0.52);
  ctx.quadraticCurveTo(len * (0.5 - snout * 0.2), h * 0.5, len * 0.5, 0);
  ctx.closePath();
}

function paintPattern(ctx, sp, len, depth, rng) {
  const h = len * depth;
  ctx.save();
  bodyPath(ctx, len, depth, sp.snout);
  ctx.clip();
  if (sp.pattern === 'bars') {
    ctx.fillStyle = sp.stripe;
    ctx.globalAlpha = 0.75;
    for (let i = 0; i < 5; i++) {
      const x = len * (0.3 - i * 0.16);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.6);
      ctx.lineTo(x - len * 0.05, h * 0.6);
      ctx.lineTo(x - len * 0.11, h * 0.6);
      ctx.lineTo(x - len * 0.06, -h * 0.6);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = sp.stripe;
    for (let i = 0; i < 26; i++) {
      const x = rng.range(-len * 0.4, len * 0.42);
      const y = rng.range(-h * 0.45, h * 0.3);
      ctx.globalAlpha = rng.range(0.35, 0.85);
      ctx.beginPath();
      ctx.arc(x, y, rng.range(1.6, len * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'band') {
    ctx.strokeStyle = sp.stripe;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = h * 0.16;
    ctx.beginPath();
    ctx.moveTo(len * 0.44, h * 0.05);
    ctx.quadraticCurveTo(len * 0.05, h * 0.02, -len * 0.42, 0);
    ctx.stroke();
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = sp.stripe;
    for (let i = 0; i < 6; i++) {
      const x = rng.range(-len * 0.38, len * 0.4);
      const y = rng.range(-h * 0.4, h * 0.35);
      ctx.globalAlpha = rng.range(0.7, 0.95);
      ctx.beginPath();
      ctx.ellipse(x, y, rng.range(len * 0.05, len * 0.13), rng.range(h * 0.14, h * 0.3), rng.range(-0.6, 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'plates') {
    ctx.fillStyle = sp.stripe;
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 7; i++) {
      const x = len * (0.34 - i * 0.12);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.34);
      ctx.lineTo(x - len * 0.045, 0);
      ctx.lineTo(x, h * 0.34);
      ctx.lineTo(x + len * 0.03, 0);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = sp.stripe;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1.2;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 9; col++) {
        const x = len * (0.38 - col * 0.09) + (row % 2) * len * 0.045;
        const y = -h * 0.36 + row * h * 0.22;
        ctx.beginPath();
        ctx.arc(x, y, len * 0.045, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Draw one fish centred at (x, y), nose toward +x, `len` pixels long.
// `wiggle` bends the tail; `silhouette` paints it as an underwater shadow.
export function drawFish(ctx, speciesId, x, y, len, angle, wiggle, rng, silhouette) {
  const sp = SPECIES[speciesId];
  const depth = sp.depth;
  const h = len * depth;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const bend = Math.sin(wiggle) * len * 0.06;

  if (sp.eel) {
    ctx.strokeStyle = silhouette ? 'rgba(16,34,44,0.85)' : sp.back;
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const t0 = i / 14, t1 = (i + 1) / 14;
      ctx.lineWidth = h * (1 - t0 * 0.75);
      ctx.beginPath();
      ctx.moveTo(len * (0.5 - t0), Math.sin(wiggle + t0 * 5.2) * len * 0.07 * t0);
      ctx.lineTo(len * (0.5 - t1), Math.sin(wiggle + t1 * 5.2) * len * 0.07 * t1);
      ctx.stroke();
    }
    if (!silhouette) {
      ctx.fillStyle = '#10151c';
      ctx.beginPath(); ctx.arc(len * 0.42, -h * 0.18, Math.max(1.6, len * 0.02), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Tail fin, forked by species, sweeping with the wiggle.
  ctx.fillStyle = silhouette ? 'rgba(16,34,44,0.85)' : sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.4, 0);
  ctx.quadraticCurveTo(-len * (0.52 + sp.tail * 0.16), -h * (0.35 + sp.tail * 0.55) + bend, -len * (0.58 + sp.tail * 0.22), -h * (0.3 + sp.tail * 0.6) + bend);
  ctx.quadraticCurveTo(-len * 0.5, bend * 0.6, -len * (0.58 + sp.tail * 0.22), h * (0.3 + sp.tail * 0.6) + bend);
  ctx.quadraticCurveTo(-len * (0.52 + sp.tail * 0.16), h * (0.35 + sp.tail * 0.55) + bend, -len * 0.4, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -h * 0.46);
  ctx.quadraticCurveTo(-len * 0.05, -h * (0.78 + depth * 0.3), -len * 0.26, -h * 0.4);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.34, len * 0.16, -h * 0.46);
  ctx.fill();

  // Body: dark back melting into a pale belly.
  const grad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
  if (silhouette) {
    grad.addColorStop(0, 'rgba(14,32,42,0.88)');
    grad.addColorStop(1, 'rgba(20,44,56,0.82)');
  } else {
    grad.addColorStop(0, sp.back);
    grad.addColorStop(0.55, sp.back);
    grad.addColorStop(1, sp.belly);
  }
  bodyPath(ctx, len, depth, sp.snout);
  ctx.fillStyle = grad;
  ctx.fill();
  if (!silhouette) paintPattern(ctx, sp, len, depth, rng);

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = silhouette ? 'rgba(16,34,44,0.85)' : sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.2, h * 0.18);
  ctx.quadraticCurveTo(len * 0.02, h * 0.52, -len * 0.06, h * 0.3);
  ctx.quadraticCurveTo(len * 0.06, h * 0.12, len * 0.2, h * 0.18);
  ctx.fill();
  if (!silhouette) {
    ctx.strokeStyle = 'rgba(20,26,24,0.35)';
    ctx.lineWidth = Math.max(1, len * 0.012);
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, h * 0.42, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#10151c';
    ctx.beginPath(); ctx.arc(len * (0.5 - sp.snout * 0.16), -h * 0.16, Math.max(1.8, len * 0.026), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(len * (0.5 - sp.snout * 0.16) + len * 0.01, -h * 0.2, Math.max(0.8, len * 0.01), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,26,24,0.55)';
    ctx.beginPath();
    ctx.moveTo(len * 0.5, h * 0.04);
    ctx.quadraticCurveTo(len * 0.44, h * 0.12, len * 0.38, h * 0.1);
    ctx.stroke();
    if (sp.whiskers) {
      ctx.strokeStyle = sp.belly;
      ctx.lineWidth = Math.max(1.2, len * 0.014);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, h * 0.08 * s);
        ctx.quadraticCurveTo(len * 0.62, h * 0.3 * s, len * 0.56, h * 0.52 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(len * 0.46, h * 0.16 * s);
        ctx.quadraticCurveTo(len * 0.56, h * 0.44 * s, len * 0.46, h * 0.66 * s);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// Rarity stars from how close a fish is to its species' best weight.
export function rarityStars(speciesId, kg) {
  const sp = SPECIES[speciesId];
  const t = (kg - sp.minKg) / Math.max(0.01, sp.maxKg - sp.minKg);
  if (t > 0.88) return 5;
  if (t > 0.68) return 4;
  if (t > 0.45) return 3;
  if (t > 0.22) return 2;
  return 1;
}

export function fishLengthCm(speciesId, kg) {
  const sp = SPECIES[speciesId];
  const t = Math.cbrt(kg / sp.maxKg);
  return Math.round(14 + t * (speciesId === 'sturgeon' ? 150 : speciesId === 'pike' ? 95 : 62));
}

export function fishValue(speciesId, kg) {
  const sp = SPECIES[speciesId];
  const t = (kg - sp.minKg) / Math.max(0.01, sp.maxKg - sp.minKg);
  return Math.max(2, Math.round(sp.price * Math.pow(kg, 0.8) * (0.65 + t * 0.9)));
}
