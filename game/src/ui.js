// Interface that stays out of the water: a slim top bar, a tension gauge
// by the rod, and parchment panels for the ledger/shop, the spots and
// gear, and the log book. Returns clickable buttons for the mouse.

import { VIEW, SPECIES, SPOTS, RODS, LINES, LURES, DAY_QUOTA } from './config.js';
import { spotOf, rodOf, lineOf, lureOf, phaseOf, bucketValue, clockLabel } from './state.js';
import { drawFish, rarityStars, fishLengthCm } from './fish-art.js';

const INK = '#26313a';
const PARCH = 'rgba(250,243,224,0.97)';
const EDGE = '#8a6a48';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(16,26,34,0.45)';
  roundRect(ctx, x + 6, y + 8, w, h, 16);
  ctx.fill();
  ctx.fillStyle = PARCH;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 28, y + 46);
  ctx.strokeStyle = 'rgba(138,106,72,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 60);
  ctx.lineTo(x + w - 28, y + 60);
  ctx.stroke();
}

function button(ctx, buttons, x, y, w, h, label, action, opts = {}) {
  const { fill = '#3f6d5a', text = '#fdf6e0', font = 19, disabled = false } = opts;
  ctx.fillStyle = disabled ? '#a89a82' : fill;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(38,49,58,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = text;
  ctx.font = `bold ${font}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + font * 0.36);
  if (!disabled) buttons.push({ x, y, w, h, action });
}

function drawTopBar(ctx, g, buttons) {
  const phase = phaseOf(g);
  ctx.fillStyle = 'rgba(18,30,40,0.78)';
  roundRect(ctx, 14, 12, 1252, 58, 14);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6e8c8';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('Last Light at Kestrel Pier', 34, 50);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#cfe0e4';
  const stats = `Day ${g.day} · ${clockLabel(g)} ${phase.name} · ${spotOf(g).name}`;
  ctx.fillText(stats, 408, 50);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Caught ${g.caughtToday}`, 838, 50);
  ctx.fillText(`${g.coins} coins`, 982, 50);
  button(ctx, buttons, 1106, 22, 66, 38, 'Ledger', 'panel:ledger', { font: 16, fill: '#5a4632' });
  button(ctx, buttons, 1178, 22, 72, 38, 'Spots', 'panel:spots', { font: 16, fill: '#5a4632' });
}

function drawPrompt(ctx, g) {
  let text = '';
  if (g.mode === 'idle') text = 'Hold SPACE or mouse to charge the cast · ↑↓ aim · L ledger · M spots · B log book';
  else if (g.mode === 'charging') text = 'Release to cast — fuller bar, farther water';
  else if (g.mode === 'waiting' && g.cast) {
    text = g.cast.phase === 'take' ? 'STRIKE! Space / click — NOW!'
      : g.cast.phase === 'nibble' || g.cast.phase === 'approach' ? 'Dips are lies… wait for the plunge'
      : 'Watch the bobber. Strike only when it plunges under.';
  } else if (g.mode === 'fighting' && g.cast) {
    text = g.cast.surgeState === 'gather' ? 'It gathers itself — get ready to ease off!'
      : g.cast.surgeState === 'surge' ? 'SURGE! Release to give line!'
      : 'Hold to reel · ease off on surges · never let it go slack';
  } else if (g.mode === 'landed') text = 'Space / click to cast again · L to sell the day';
  if (!text) return;
  ctx.font = 'bold 21px Georgia, serif';
  const w = ctx.measureText(text).width + 44;
  const urgent = g.cast && g.cast.phase === 'take';
  ctx.fillStyle = urgent ? 'rgba(176,52,32,0.92)' : 'rgba(18,30,40,0.78)';
  roundRect(ctx, (VIEW.width - w) / 2, 82, w, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, 109);
}

function drawChargeBar(ctx, g) {
  if (g.mode !== 'charging') return;
  const x = 470, y = 640, w = 340, h = 22;
  ctx.fillStyle = 'rgba(18,30,40,0.8)';
  roundRect(ctx, x - 8, y - 30, w + 16, h + 44, 12);
  ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAST POWER', x + w / 2, y - 10);
  ctx.fillStyle = '#31424e';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fb069');
  grad.addColorStop(0.7, '#e0a83c');
  grad.addColorStop(1, '#d96a35');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w * g.charge, h, 8);
  ctx.fill();
}

function drawTension(ctx, g) {
  if (g.mode !== 'fighting' || !g.cast) return;
  const c = g.cast;
  const x = 902, y = 618, w = 330, h = 24;
  ctx.fillStyle = 'rgba(18,30,40,0.82)';
  roundRect(ctx, x - 10, y - 34, w + 20, h + 50, 12);
  ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LINE TENSION', x, y - 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = c.tension > 0.85 ? '#ff8a6a' : '#cfe0e4';
  ctx.fillText(c.surgeState === 'surge' ? 'SURGING!' : c.surgeState === 'gather' ? 'gathering…' : SPECIES[c.fish.species].name, x + w, y - 12);
  ctx.fillStyle = '#31424e';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  // Safe band, danger band, then the needle of strain.
  ctx.fillStyle = 'rgba(127,176,105,0.55)';
  ctx.fillRect(x + w * 0.12, y, w * 0.55, h);
  ctx.fillStyle = 'rgba(217,106,53,0.75)';
  ctx.fillRect(x + w * 0.82, y, w * 0.18, h);
  const t = Math.min(1, c.tension);
  ctx.fillStyle = t > 0.85 ? '#e8543c' : t > 0.6 ? '#e0a83c' : '#7fb069';
  roundRect(ctx, x, y, Math.max(10, w * t), h, 8);
  ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('slack = hook slips', x, y + h + 20);
  ctx.textAlign = 'right';
  ctx.fillText('full = line snaps', x + w, y + h + 20);
}

function drawBannerAndMessage(ctx, g) {
  if (g.banner && g.time < g.bannerUntil) {
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(18,30,40,0.55)';
    ctx.fillText(g.banner, VIEW.width / 2 + 3, 203);
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(g.banner, VIEW.width / 2, 200);
  }
  if (g.message && g.time < g.messageUntil) {
    ctx.font = '20px Georgia, serif';
    const w = Math.min(980, ctx.measureText(g.message).width + 48);
    ctx.fillStyle = 'rgba(250,243,224,0.94)';
    roundRect(ctx, (VIEW.width - w) / 2, 656, w, 42, 12);
    ctx.fill();
    ctx.strokeStyle = EDGE;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(g.message, VIEW.width / 2, 684);
  }
}

function stars(ctx, x, y, n, size = 17) {
  ctx.font = `${size}px Georgia, serif`;
  ctx.textAlign = 'left';
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < n ? '#e0a83c' : 'rgba(38,49,58,0.25)';
    ctx.fillText('★', x + i * (size + 2), y);
  }
}

function drawCatchCard(ctx, g) {
  if (g.mode !== 'landed' || !g.cast || !g.cast.landedEntry) return;
  const entry = g.cast.landedEntry;
  const sp = SPECIES[entry.species];
  const x = 742, y = 150, w = 470, h = 252;
  panel(ctx, x, y, w, h, 'Landed!');
  drawFish(ctx, entry.species, x + w / 2, y + 118, 300, -0.06, g.time * 6, g.rng, false);
  ctx.fillStyle = INK;
  ctx.font = 'bold 29px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(sp.name, x + w / 2, y + 186);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#6a5a44';
  ctx.fillText(sp.latin, x + w / 2, y + 210);
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.fillText(`${entry.kg.toFixed(2)} kg · ${fishLengthCm(entry.species, entry.kg)} cm · worth ${entry.value} coins`, x + w / 2, y + 240);
  stars(ctx, x + w / 2 - 48, y + 84, rarityStars(entry.species, entry.kg), 19);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#6a5a44';
  ctx.textAlign = 'right';
  ctx.fillText(`bucket: ${g.bucket.length} fish · ${bucketValue(g)} coins`, x + w - 24, y + 44);
}

function gearRow(ctx, g, buttons, x, y, w, title, items, ownedIds, equippedId, kind) {
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x, y);
  let cy = y + 10;
  for (const item of items) {
    const owned = ownedIds.includes(item.id);
    const equipped = equippedId === item.id;
    ctx.fillStyle = equipped ? 'rgba(127,176,105,0.35)' : 'rgba(138,106,72,0.12)';
    roundRect(ctx, x, cy, w, 44, 10);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, x + 14, cy + 20);
    ctx.font = '14.5px Georgia, serif';
    ctx.fillStyle = '#6a5a44';
    ctx.fillText(item.blurb, x + 14, cy + 38);
    if (equipped) {
      ctx.fillStyle = '#3f6d5a';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('IN USE', x + w - 14, cy + 28);
      ctx.textAlign = 'left';
    } else if (owned) {
      button(ctx, buttons, x + w - 104, cy + 6, 90, 32, 'Use', `equip:${kind}:${item.id}`, { font: 16 });
    } else {
      button(ctx, buttons, x + w - 124, cy + 6, 110, 32, `Buy ${item.cost}c`, `buy:${kind}:${item.id}`, {
        font: 16, fill: '#8a5a2a', disabled: g.coins < item.cost,
      });
    }
    cy += 50;
  }
  return cy;
}

function drawLedger(ctx, g, buttons) {
  const x = 120, y = 88, w = 1040, h = 556;
  panel(ctx, x, y, w, h, `The day's ledger — Day ${g.day}`);
  // Left: what the bucket holds and what the day is worth.
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Bucket (${g.bucket.length} fish)`, x + 30, y + 96);
  let cy = y + 108;
  if (g.bucket.length === 0) {
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = '#6a5a44';
    ctx.fillText('Empty. The lake is waiting.', x + 30, cy + 26);
    cy += 44;
  }
  for (const f of g.bucket.slice(-8)) {
    drawFish(ctx, f.species, x + 72, cy + 17, 74, 0, 1.2, g.rng, false);
    ctx.fillStyle = INK;
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`${SPECIES[f.species].name}`, x + 124, cy + 14);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#6a5a44';
    ctx.fillText(`${f.kg.toFixed(2)} kg`, x + 124, cy + 34);
    ctx.fillStyle = INK;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${f.value}c`, x + 452, cy + 24);
    ctx.textAlign = 'left';
    cy += 42;
  }
  const total = bucketValue(g);
  ctx.strokeStyle = 'rgba(138,106,72,0.6)';
  ctx.beginPath(); ctx.moveTo(x + 30, cy + 6); ctx.lineTo(x + 452, cy + 6); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`Bucket value ${total}c · sold today ${g.soldToday}c`, x + 30, cy + 36);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#6a5a44';
  const dayWorth = g.soldToday + total;
  ctx.fillText(`Day's worth ${dayWorth}c of ${DAY_QUOTA}c quota ${dayWorth >= DAY_QUOTA ? '— quota met!' : ''}`, x + 30, cy + 62);
  // Quota bar.
  ctx.fillStyle = 'rgba(138,106,72,0.25)';
  roundRect(ctx, x + 30, cy + 74, 422, 14, 7); ctx.fill();
  ctx.fillStyle = dayWorth >= DAY_QUOTA ? '#3f6d5a' : '#e0a83c';
  roundRect(ctx, x + 30, cy + 74, 422 * Math.min(1, dayWorth / DAY_QUOTA), 14, 7); ctx.fill();
  button(ctx, buttons, x + 30, y + h - 66, 250, 46, `Sell all for ${total}c`, 'sell', { font: 20, disabled: total === 0 });
  button(ctx, buttons, x + 296, y + h - 66, 156, 46, 'Back to water', 'close', { font: 18, fill: '#5a4632' });

  // Right: the tackle shop.
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Tackle shop — ${g.coins} coins`, x + 512, y + 96);
  let sy = gearRow(ctx, g, buttons, x + 512, y + 122, 498, 'Rods (cast reach & control)', RODS, g.owned.rods, g.rodId, 'rod');
  sy = gearRow(ctx, g, buttons, x + 512, sy + 6, 498, 'Lines (tension they can bear)', LINES, g.owned.lines, g.lineId, 'line');
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#6a5a44';
  ctx.fillText('Lures live under Spots & gear (M). They change the cast itself.', x + 512, sy + 24);
}

function drawSpots(ctx, g, buttons) {
  const x = 90, y = 84, w = 1100, h = 562;
  panel(ctx, x, y, w, h, 'Spots, gear and the hour');
  // Spot cards across the top.
  let cx = x + 28;
  for (const spot of SPOTS) {
    const owned = g.owned.spots.includes(spot.id);
    const here = g.spotId === spot.id;
    ctx.fillStyle = here ? 'rgba(127,176,105,0.4)' : 'rgba(138,106,72,0.13)';
    roundRect(ctx, cx, y + 82, 252, 168, 12);
    ctx.fill();
    ctx.strokeStyle = here ? '#3f6d5a' : 'rgba(138,106,72,0.5)';
    ctx.lineWidth = here ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(spot.name, cx + 16, y + 116);
    ctx.font = '15.5px Georgia, serif';
    ctx.fillStyle = '#5d4c36';
    const words = spot.blurb.split(' ');
    let line = '', ly = y + 142;
    for (const word of words) {
      if (ctx.measureText(`${line} ${word}`).width > 218) { ctx.fillText(line, cx + 16, ly); ly += 21; line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    if (line) ctx.fillText(line, cx + 16, ly);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#6a5a44';
    ctx.fillText(`depth ${spot.depthM} m · snags ${Math.round(spot.snag * 100)}%`, cx + 16, y + 206);
    if (here) {
      ctx.fillStyle = '#3f6d5a';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText('YOU ARE HERE', cx + 16, y + 232);
    } else if (owned) {
      button(ctx, buttons, cx + 16, y + 212, 110, 32, 'Go there', `spot:${spot.id}`, { font: 16 });
    } else {
      button(ctx, buttons, cx + 16, y + 212, 140, 32, `Unlock ${spot.cost}c`, `buyspot:${spot.id}`, { font: 16, fill: '#8a5a2a', disabled: g.coins < spot.cost });
    }
    cx += 266;
  }
  // Lures on the left, the hour on the right.
  gearRow(ctx, g, buttons, x + 28, y + 282, 620, 'Lures (sink, flight, who bites)', LURES, g.owned.lures, g.lureId, 'lure');
  const hx = x + 690;
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`The hour — ${clockLabel(g)} ${phaseOf(g).name}`, hx, y + 282);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#6a5a44';
  ctx.fillText('Species keep hours. Wait for the light', hx, y + 308);
  ctx.fillText(`Rod: ${rodOf(g).name} · Line: ${lineOf(g).name}`, hx, y + 330);
  const waits = [['Dawn 05:30', 5.5], ['Midday 11:00', 11], ['Golden 17:30', 17.5], ['Dusk 19:30', 19.5], ['Night 21:30', 21.5]];
  waits.forEach(([label, hour], i) => {
    button(ctx, buttons, hx, y + 346 + i * 41, 190, 34, label, `wait:${hour}`, { font: 16, fill: '#46617a' });
  });
  button(ctx, buttons, x + w - 198, y + 14, 170, 40, 'Back to water', 'close', { font: 17, fill: '#5a4632' });
}

function drawLog(ctx, g, buttons) {
  const x = 140, y = 96, w = 1000, h = 540;
  panel(ctx, x, y, w, h, 'Log book — every species in the lake');
  const ids = Object.keys(SPECIES);
  ids.forEach((id, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const cx = x + 36 + col * 192, cy = y + 92 + row * 196;
    const entry = g.log[id];
    ctx.fillStyle = entry ? 'rgba(127,176,105,0.22)' : 'rgba(138,106,72,0.12)';
    roundRect(ctx, cx, cy, 178, 178, 12);
    ctx.fill();
    drawFish(ctx, id, cx + 89, cy + 62, 138, 0, 1.4, g.rng, !entry);
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(entry ? SPECIES[id].name : '???', cx + 89, cy + 122);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#6a5a44';
    ctx.fillText(entry ? `caught ${entry.count} · best ${entry.bestKg.toFixed(2)} kg` : 'not yet caught', cx + 89, cy + 146);
    if (entry) stars(ctx, cx + 89 - 44, cy + 168, rarityStars(id, entry.bestKg), 15);
  });
  button(ctx, buttons, x + 36, y + h - 62, 170, 44, 'Back to water', 'close', { font: 17, fill: '#5a4632' });
  ctx.fillStyle = '#6a5a44';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Object.keys(g.log).length} of ${ids.length} species logged · ${g.caughtTotal} fish all time`, x + 230, y + h - 34);
}

export function drawUi(ctx, g) {
  const buttons = [];
  drawTopBar(ctx, g, buttons);
  if (!g.panel) {
    drawPrompt(ctx, g);
    drawChargeBar(ctx, g);
    drawTension(ctx, g);
    drawCatchCard(ctx, g);
  }
  drawBannerAndMessage(ctx, g);
  if (g.panel === 'ledger') drawLedger(ctx, g, buttons);
  else if (g.panel === 'spots') drawSpots(ctx, g, buttons);
  else if (g.panel === 'log') drawLog(ctx, g, buttons);
  return buttons;
}
