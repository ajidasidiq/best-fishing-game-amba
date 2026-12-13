// Drawing whatever is on the end of the line: the flying lure, the bobber
// and its dips, the approaching shadow, the hooked fish thrashing under
// tension, and the leap when it lands.

import { VIEW, SPECIES } from './config.js';
import { drawFish } from './fish-art.js';
import { drawLine, ANGLER } from './scene.js';
import { lureOf } from './state.js';

const WL = VIEW.waterline;

function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(x * 0.05) * 0.08 + dip * 0.2);
  ctx.fillStyle = '#e8543c';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(38,49,58,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a2a1c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -22); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(0, -24, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLure(ctx, g, x, y) {
  const lure = lureOf(g);
  const glow = lure.id === 'glow';
  if (glow) {
    const halo = ctx.createRadialGradient(x, y, 2, x, y, 46);
    halo.addColorStop(0, 'rgba(140,255,170,0.75)');
    halo.addColorStop(1, 'rgba(140,255,170,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 46, y - 46, 92, 92);
  }
  ctx.fillStyle = lure.id === 'spoon' ? '#d98a4b' : lure.id === 'fly' ? '#7a4a6e' : lure.id === 'jig' ? '#5d686f' : glow ? '#8cffaa' : '#b35c6e';
  ctx.beginPath();
  ctx.ellipse(x, y, 11, 5.5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8d2d8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 9, y + 6, 6, -0.4, Math.PI * 1.15);
  ctx.stroke();
}

export function drawCast(ctx, g, rod) {
  // Ambient shadows first, behind everything on the line.
  if (g.ambient) {
    for (const a of g.ambient) {
      drawFish(ctx, a.species, a.x, a.y, 74, a.vx >= 0 ? 0 : Math.PI, a.wiggle, g.rng, true);
    }
  }
  const c = g.cast;
  if (!c) return;

  if (c.phase === 'flying') {
    drawLine(ctx, g, rod, c.bobberX, c.bobberY, 0.08);
    drawBobber(ctx, c.bobberX, c.bobberY, 0);
    drawLure(ctx, g, c.bobberX + 16, c.bobberY + 22);
    return;
  }

  if (g.mode === 'waiting') {
    const lureX = c.bobberX + 6;
    const lureY = WL + 14 + c.lureDepth;
    // Approaching fish: a shadow that resolves into colour as it nears.
    if (c.fish) {
      const f = c.fish;
      const near = Math.max(0, 1 - Math.abs(f.x - c.bobberX) / 320);
      const len = 66 + f.kg * 26;
      drawFish(ctx, f.species, f.x, f.y, len, f.x <= c.bobberX ? 0.08 : Math.PI - 0.08, f.wiggle, g.rng, near < 0.55);
      if (c.phase === 'take') {
        ctx.font = 'bold 44px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e8543c';
        ctx.fillText('!', c.bobberX, WL - 56 + Math.sin(g.time * 18) * 3);
      }
    }
    ctx.strokeStyle = 'rgba(238,242,238,0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(c.bobberX, c.bobberY + 6);
    ctx.quadraticCurveTo(c.bobberX + 10, (c.bobberY + lureY) / 2, lureX, lureY);
    ctx.stroke();
    drawLure(ctx, g, lureX, lureY);
    drawLine(ctx, g, rod, c.bobberX, c.bobberY - 18, c.phase === 'take' ? 0.45 : 0.12);
    drawBobber(ctx, c.bobberX, c.bobberY, c.dip);
    return;
  }

  if (g.mode === 'fighting' && c.fish) {
    const f = c.fish;
    const len = 84 + f.kg * 30;
    const thrash = Math.sin(f.wiggle * 1.7) * 0.16;
    const facing = c.surgeState === 'surge' && c.surgeDir > 0 ? 0.1 : Math.PI + 0.22;
    // A surging fish breaks the surface; a calm one stays a shadow with colour.
    const surfacing = c.surgeState !== 'calm' || f.x < 620 || c.tension > 0.55;
    drawFish(ctx, f.species, f.x, surfacing ? Math.min(f.y, WL + 26) : f.y, len, facing + thrash, f.wiggle, g.rng, !surfacing);
    drawLine(ctx, g, rod, f.x + Math.cos(facing) * len * 0.46, (surfacing ? Math.min(f.y, WL + 26) : f.y) - 6, c.tension);
    if (c.surgeState === 'gather') {
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd98a';
      ctx.fillText('…', f.x, WL - 34);
    }
    return;
  }

  if (g.mode === 'landed' && c.fish) {
    // The leap: an arc from the water to the bucket, frozen by the card.
    const t = Math.min(1, (g.time - c.landedAt) / 0.85);
    const x = 428 + (ANGLER.x - 66 - 428) * t;
    const y = WL - Math.sin(t * Math.PI) * 190 - t * 30;
    const len = 96 + c.fish.kg * 30;
    drawFish(ctx, c.fish.species, x, y, len, -0.7 + t * 1.5, g.time * 14, g.rng, false);
    drawLine(ctx, g, rod, x - len * 0.3, y - 8, 0.3);
  }
}
