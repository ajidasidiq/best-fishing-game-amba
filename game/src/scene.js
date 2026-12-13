// The painting of the lake: sky and sun by the hour, layered hills, water
// with a glitter path, the pier, reeds, and the angler whose rod bends
// with the line's tension. Everything is drawn in code, every frame.

import { VIEW } from './config.js';
import { phaseOf, spotOf } from './state.js';
import { drawFish } from './fish-art.js';

export const ANGLER = { x: 252, deckY: 446 };
const WL = VIEW.waterline;

function lerp(a, b, t) { return a + (b - a) * t; }

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(hexA, hexB, t) {
  const a = hexRgb(hexA), b = hexRgb(hexB);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

// Where the rod handle and tip are, given aim and how hard the fish pulls.
export function rodGeometry(g) {
  const bend = g.cast && g.mode === 'fighting' ? g.cast.tension : 0;
  const chargePull = g.mode === 'charging' ? g.charge * 0.5 : 0;
  const handX = ANGLER.x + 34, handY = ANGLER.deckY - 96;
  const lift = 0.55 + g.aim * 0.75 - chargePull * 0.55 - bend * 0.34;
  const tipX = handX + 168 * Math.cos(lift * 0.62) + bend * 26;
  const tipY = handY - 168 * Math.sin(lift * 0.62) + bend * 44 + chargePull * 30;
  const ctrlX = (handX + tipX) / 2 + 12;
  const ctrlY = (handY + tipY) / 2 - 16 + bend * 30;
  return { handX, handY, tipX, tipY, ctrlX, ctrlY, bend };
}

function drawSky(ctx, g, phase) {
  const grad = ctx.createLinearGradient(0, 0, 0, WL);
  grad.addColorStop(0, phase.sky[0]);
  grad.addColorStop(0.62, phase.sky[1]);
  grad.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, WL + 2);

  const night = phase.id === 'night' || phase.id === 'dusk';
  if (night) {
    for (const star of g.stars) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(g.time * 0.9 + star.tw));
      ctx.fillStyle = `rgba(240,246,255,${(phase.id === 'night' ? 0.9 : 0.4) * tw})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sun or moon, with a halo that thickens toward dusk.
  const sunX = phase.id === 'night' ? 1052 : phase.id === 'dawn' ? 952 : phase.id === 'day' ? 820 : 884;
  const sunY = phase.sunY;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 300);
  halo.addColorStop(0, phase.id === 'night' ? 'rgba(210,226,245,0.35)' : 'rgba(255,214,140,0.55)');
  halo.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 300, sunY - 300, 600, 600);
  ctx.fillStyle = phase.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, phase.id === 'night' ? 30 : 40, 0, Math.PI * 2);
  ctx.fill();
  if (phase.id === 'night') {
    ctx.fillStyle = 'rgba(160,178,200,0.5)';
    for (const [dx, dy, r] of [[-9, -6, 6], [11, 8, 4.5], [4, -14, 3.5]]) {
      ctx.beginPath(); ctx.arc(sunX + dx, sunY + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Clouds drift; tinted by the hour.
  for (const cloud of g.clouds) {
    const x = ((cloud.x + g.time * cloud.v) % 1500) - 110;
    ctx.fillStyle = phase.id === 'night' ? 'rgba(28,42,64,0.75)'
      : phase.id === 'dusk' ? 'rgba(120,80,110,0.55)'
      : phase.id === 'day' ? 'rgba(255,255,255,0.88)' : 'rgba(255,232,205,0.8)';
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * cloud.s, cloud.y + dy * cloud.s, r * cloud.s * 1.5, r * cloud.s * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Gulls by day, gone by dark.
  if (phase.id === 'day' || phase.id === 'golden' || phase.id === 'dawn') {
    ctx.strokeStyle = 'rgba(40,54,66,0.7)';
    ctx.lineWidth = 2.2;
    for (const gull of g.gulls) {
      const x = ((gull.x + g.time * gull.v) % 1420) - 70;
      const y = gull.y + Math.sin(g.time * 0.8 + gull.phase) * 9;
      const flap = Math.sin(g.time * 6 + gull.phase) * 7;
      ctx.beginPath();
      ctx.moveTo(x - 15, y - flap);
      ctx.quadraticCurveTo(x - 5, y + 3, x, y);
      ctx.quadraticCurveTo(x + 5, y + 3, x + 15, y - flap);
      ctx.stroke();
    }
  }
}

function drawHills(ctx, g, phase) {
  const layers = [
    { base: WL - 118, amp: 58, color: mix(phase.hill, phase.sky[1], 0.55), seed: 1.7 },
    { base: WL - 66, amp: 44, color: mix(phase.hill, phase.sky[1], 0.25), seed: 4.2 },
    { base: WL - 18, amp: 26, color: phase.hill, seed: 8.9 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, WL + 2);
    for (let x = 0; x <= VIEW.width; x += 32) {
      const y = layer.base
        - Math.abs(Math.sin(x * 0.0016 + layer.seed)) * layer.amp
        - Math.sin(x * 0.006 + layer.seed * 2) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, WL + 2);
    ctx.fill();
  }
  // Pine silhouettes along the near shore.
  ctx.fillStyle = mix(phase.hill, '#0e1a16', 0.45);
  for (let i = 0; i < 26; i++) {
    const x = 420 + i * 34 + Math.sin(i * 12.9898) * 9;
    const h = 34 + (Math.sin(i * 78.233) * 0.5 + 0.5) * 30;
    const y = WL - 6 - Math.abs(Math.sin(x * 0.0016 + 8.9)) * 20;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x - h * 0.26, y);
    ctx.lineTo(x + h * 0.26, y);
    ctx.fill();
    ctx.fillRect(x - 2, y - 4, 4, 8);
  }
}

function drawWater(ctx, g, phase) {
  const spot = spotOf(g);
  const grad = ctx.createLinearGradient(0, WL, 0, VIEW.height);
  grad.addColorStop(0, phase.water[0]);
  grad.addColorStop(1, phase.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WL, VIEW.width, VIEW.height - WL);

  // Sun glitter path under the sun or moon.
  const sunX = phase.id === 'night' ? 1052 : phase.id === 'dawn' ? 952 : phase.id === 'day' ? 820 : 884;
  for (let i = 0; i < 90; i++) {
    const t = (i * 0.618) % 1;
    const y = WL + 8 + t * (VIEW.height - WL - 24);
    const spread = 26 + t * 190;
    const x = sunX + Math.sin(i * 39.7 + g.time * (0.7 + t)) * spread;
    const w = 12 + t * 46 * (0.6 + 0.4 * Math.sin(i * 7.3 + g.time * 2.2));
    ctx.fillStyle = phase.id === 'night' ? 'rgba(214,230,248,0.35)' : 'rgba(255,222,150,0.4)';
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }

  // Underwater shapes: weed beds and rocks by spot, faint with depth.
  ctx.fillStyle = 'rgba(10,34,40,0.35)';
  const rocks = spot.id === 'rocks' ? 9 : spot.id === 'buoy' ? 5 : 4;
  for (let i = 0; i < rocks; i++) {
    const x = 480 + i * 92 + Math.sin(i * 17.3) * 26;
    const y = VIEW.height - 26 - (Math.sin(i * 5.1) * 0.5 + 0.5) * 60;
    ctx.beginPath();
    ctx.ellipse(x, y, 58, 26, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(24,74,58,0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const weed = spot.id === 'marsh' ? 34 : 16;
  for (let i = 0; i < weed; i++) {
    const x = 400 + i * (860 / weed) + Math.sin(i * 23.7) * 14;
    const h = 52 + (Math.sin(i * 9.4) * 0.5 + 0.5) * 78;
    const sway = Math.sin(g.time * 0.9 + i * 1.7) * 9;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.height - h * 0.6, x + sway, VIEW.height - h);
    ctx.stroke();
  }

  // Surface wavelets.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 42; i++) {
    const y = WL + 10 + ((i * 53) % 230);
    const x = ((i * 197 + g.time * (9 + (i % 5) * 3)) % 1360) - 40;
    const w = 22 + (i % 4) * 13;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3.4, x + w, y);
    ctx.stroke();
  }
  // The bright skin of the surface itself.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(0, WL - 1, VIEW.width, 2);
}

function drawPier(ctx, g, phase) {
  const deckY = ANGLER.deckY;
  const dark = phase.id === 'night' || phase.id === 'dusk';
  // Posts going into the water, with their reflections.
  for (const px of [36, 150, 264, 352]) {
    ctx.fillStyle = dark ? '#3a2f28' : '#5d4632';
    ctx.fillRect(px, deckY, 15, 150);
    ctx.fillStyle = 'rgba(20,36,44,0.4)';
    ctx.fillRect(px - 3, WL + 64, 21, 90);
  }
  // Deck planks.
  for (let i = 0; i < 12; i++) {
    const x = -8 + i * 33;
    ctx.fillStyle = i % 2 ? (dark ? '#6b5138' : '#8a6a48') : (dark ? '#75593e' : '#96754f');
    ctx.fillRect(x, deckY - 9, 31, 12);
    ctx.strokeStyle = 'rgba(40,26,16,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, deckY - 8.5, 30, 11);
  }
  ctx.fillStyle = dark ? '#4c3826' : '#6e5136';
  ctx.fillRect(-8, deckY + 3, 398, 9);

  // The pier lantern: lit when the light goes.
  const lx = 96, ly = deckY - 118;
  ctx.strokeStyle = dark ? '#2e2620' : '#4a3a2a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(lx, deckY - 6); ctx.lineTo(lx, ly + 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx, ly + 6); ctx.quadraticCurveTo(lx + 26, ly - 8, lx + 40, ly + 12); ctx.stroke();
  if (phase.glow > 0.1) {
    const glow = ctx.createRadialGradient(lx + 40, ly + 30, 4, lx + 40, ly + 30, 150);
    glow.addColorStop(0, `rgba(255,196,96,${0.5 * phase.glow})`);
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 110, ly - 120, 300, 300);
  }
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(lx + 30, ly + 12, 20, 30);
  ctx.fillStyle = phase.glow > 0.1 ? '#ffd98a' : '#9fb4ba';
  ctx.fillRect(lx + 34, ly + 17, 12, 20);

  // Bucket of the day's catch and a tackle box at the angler's feet.
  const bx = ANGLER.x - 92, by = deckY - 9;
  ctx.fillStyle = '#7d8b93';
  ctx.beginPath();
  ctx.moveTo(bx, by - 40); ctx.lineTo(bx + 52, by - 40); ctx.lineTo(bx + 46, by); ctx.lineTo(bx + 6, by);
  ctx.fill();
  ctx.fillStyle = '#98a7ae';
  ctx.fillRect(bx - 2, by - 45, 56, 7);
  if (g.bucket.length > 0) {
    const top = g.bucket[g.bucket.length - 1];
    drawFish(ctx, top.species, bx + 26, by - 47, 58, -0.5 + Math.sin(g.time * 7) * 0.06, g.time * 9, g.rng, false);
  }
  ctx.fillStyle = '#8a4a38';
  ctx.fillRect(ANGLER.x + 62, by - 26, 58, 26);
  ctx.fillStyle = '#a85c44';
  ctx.fillRect(ANGLER.x + 62, by - 32, 58, 9);
  ctx.strokeStyle = '#5d3226';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ANGLER.x + 78, by - 32);
  ctx.quadraticCurveTo(ANGLER.x + 91, by - 46, ANGLER.x + 104, by - 32);
  ctx.stroke();
}

function drawAngler(ctx, g, phase) {
  const { x, deckY } = ANGLER;
  const rod = rodGeometry(g);
  const bob = Math.sin(g.time * 1.6) * 1.6;
  const dark = phase.id === 'night' || phase.id === 'dusk';
  const jacket = dark ? '#7a4632' : '#b35c38';
  const trousers = dark ? '#33404e' : '#46586a';

  // Legs and boots, planted against the pull.
  ctx.strokeStyle = trousers;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, deckY - 66 + bob); ctx.lineTo(x - 20, deckY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, deckY - 66 + bob); ctx.lineTo(x + 26, deckY - 8); ctx.stroke();
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x - 34, deckY - 12, 26, 9);
  ctx.fillRect(x + 14, deckY - 12, 28, 9);

  // Torso leaning into the fight.
  const lean = rod.bend * 13 - (g.mode === 'charging' ? g.charge * 7 : 0);
  ctx.strokeStyle = jacket;
  ctx.lineWidth = 27;
  ctx.beginPath();
  ctx.moveTo(x + 2, deckY - 62 + bob);
  ctx.quadraticCurveTo(x + 8 + lean * 0.5, deckY - 104 + bob, x + 14 + lean, deckY - 132 + bob);
  ctx.stroke();
  // Scarf.
  ctx.strokeStyle = '#e0a83c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 12 + lean, deckY - 128 + bob);
  ctx.quadraticCurveTo(x - 12, deckY - 118 + bob + Math.sin(g.time * 2.4) * 4, x - 26, deckY - 100 + bob + Math.sin(g.time * 2.4 + 1) * 5);
  ctx.stroke();

  // Head and flat cap.
  const hx = x + 18 + lean, hy = deckY - 152 + bob;
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(hx, hy, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a5a48';
  ctx.beginPath(); ctx.arc(hx - 1, hy - 5, 17.5, Math.PI * 0.95, Math.PI * 2.02); ctx.fill();
  ctx.fillRect(hx + 4, hy - 10, 26, 5);
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(hx + 9, hy + 1, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,30,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (rod.bend > 0.55) { ctx.arc(hx + 10, hy + 10, 3.4, 0, Math.PI * 2); }
  else { ctx.moveTo(hx + 6, hy + 9); ctx.quadraticCurveTo(hx + 12, hy + 12, hx + 16, hy + 8); }
  ctx.stroke();

  // Arms to the rod handle.
  ctx.strokeStyle = jacket;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x + 12 + lean, deckY - 122 + bob);
  ctx.quadraticCurveTo(x + 34, deckY - 112 + bob, rod.handX, rod.handY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8 + lean, deckY - 116 + bob);
  ctx.quadraticCurveTo(x + 26, deckY - 92 + bob, rod.handX - 14, rod.handY + 12);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(rod.handX, rod.handY, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(rod.handX - 14, rod.handY + 12, 6.5, 0, Math.PI * 2); ctx.fill();

  // The rod itself, bending toward the fish; reel under the handle.
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(rod.handX - 26, rod.handY + 20);
  ctx.lineTo(rod.handX + 8, rod.handY - 4);
  ctx.stroke();
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(rod.handX, rod.handY);
  ctx.quadraticCurveTo(rod.ctrlX, rod.ctrlY, rod.tipX, rod.tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230,225,210,0.8)';
  ctx.lineWidth = 1.2;
  for (const t of [0.3, 0.55, 0.8]) {
    const px = lerp(lerp(rod.handX, rod.ctrlX, t), lerp(rod.ctrlX, rod.tipX, t), t);
    const py = lerp(lerp(rod.handY, rod.ctrlY, t), lerp(rod.ctrlY, rod.tipY, t), t);
    ctx.beginPath(); ctx.arc(px, py + 4, 3.2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#8d99a2';
  ctx.beginPath(); ctx.arc(rod.handX - 6, rod.handY + 14, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d686f';
  ctx.beginPath(); ctx.arc(rod.handX - 6, rod.handY + 14, 4, 0, Math.PI * 2); ctx.fill();
  if (g.reeling) {
    const a = g.time * 22;
    ctx.strokeStyle = '#c8d2d8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rod.handX - 6, rod.handY + 14);
    ctx.lineTo(rod.handX - 6 + Math.cos(a) * 13, rod.handY + 14 + Math.sin(a) * 13);
    ctx.stroke();
  }
  return rod;
}

// The line from rod tip to whatever is on the end of it. Slack sags,
// tension pulls it straight and colours it toward alarm red.
export function drawLine(ctx, g, rod, endX, endY, tension) {
  const dist = Math.hypot(endX - rod.tipX, endY - rod.tipY);
  const sag = Math.max(0, 46 - tension * 60) * Math.min(1, dist / 420);
  ctx.strokeStyle = tension > 0.78 ? 'rgba(232,84,60,0.95)' : tension > 0.5 ? 'rgba(240,190,110,0.95)' : 'rgba(238,242,238,0.9)';
  ctx.lineWidth = tension > 0.5 ? 2 : 1.5;
  ctx.beginPath();
  ctx.moveTo(rod.tipX, rod.tipY);
  ctx.quadraticCurveTo((rod.tipX + endX) / 2, (rod.tipY + endY) / 2 + sag, endX, endY);
  ctx.stroke();
}

function drawReeds(ctx, g, phase) {
  const dark = phase.id === 'night' || phase.id === 'dusk';
  for (const reed of g.reeds) {
    if (reed.x > 400 && reed.x < 1180) continue; // keep the fishing water clear
    const sway = Math.sin(g.time * 1.1 + reed.phase) * 5;
    ctx.strokeStyle = dark ? 'rgba(30,52,44,0.9)' : 'rgba(62,102,70,0.9)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(reed.x, WL + 26);
    ctx.quadraticCurveTo(reed.x + reed.lean * 40, WL - reed.h * 0.5, reed.x + reed.lean * 70 + sway, WL - reed.h);
    ctx.stroke();
    if (reed.h > 72) {
      ctx.fillStyle = dark ? '#4a3423' : '#6e4a2a';
      ctx.beginPath();
      ctx.ellipse(reed.x + reed.lean * 70 + sway, WL - reed.h - 9, 4.6, 13, reed.lean, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawRipples(ctx, g) {
  for (const r of g.ripples) {
    const t = (g.time - r.born) / r.life;
    if (t < 0 || t > 1) continue;
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - t)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 6 + t * r.size, (6 + t * r.size) * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const s of g.splashes) {
    const t = (g.time - s.born) / s.life;
    if (t < 0 || t > 1) continue;
    for (let i = 0; i < s.drops; i++) {
      const a = (i / s.drops) * Math.PI - Math.PI;
      const vx = Math.cos(a) * s.power * (0.4 + ((i * 37) % 10) / 14);
      const vy = Math.sin(a) * s.power - s.power * 0.9;
      const px = s.x + vx * t * 0.55;
      const py = s.y + vy * t * 0.55 + 340 * t * t * 0.55;
      ctx.fillStyle = `rgba(240,250,255,${0.9 * (1 - t)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.6 - t * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawScene(ctx, g) {
  const phase = phaseOf(g);
  drawSky(ctx, g, phase);
  drawHills(ctx, g, phase);
  drawWater(ctx, g, phase);
  drawPier(ctx, g, phase);
  const rod = drawAngler(ctx, g, phase);
  drawReeds(ctx, g, phase);
  return rod;
}
