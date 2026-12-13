// Last Light at Kestrel Pier — a small, complete fishing game.
// Cast at dawn, read the bobber, fight the surge, sell the day.
// This file only glues the parts together: state, scene, fishing, UI, input.

import { SPOTS, RODS, LINES, LURES } from './config.js';
import { makeRng, seedFromQuery } from './random.js';
import { newGame, seedScenery, say, banner, sellBucket, bucketValue } from './state.js';
import { drawScene } from './scene.js';
import { drawCast } from './cast-view.js';
import { drawUi } from './ui.js';
import { pressAction, releaseAction, updateFishing } from './fishing.js';
import { attachInput } from './input.js';
import { applyShotPose } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const g = newGame(makeRng(seedFromQuery()));
seedScenery(g);
if (params.get('shot')) applyShotPose(g, params.get('shot'));
else say(g, 'Golden hour at Kestrel Pier. Hold SPACE to charge, release to cast.', 5);

let buttons = [];

function buy(kind, id) {
  const catalogue = { rod: RODS, line: LINES, lure: LURES }[kind];
  const ownedList = { rod: g.owned.rods, line: g.owned.lines, lure: g.owned.lures }[kind];
  const item = catalogue.find((entry) => entry.id === id);
  if (!item || ownedList.includes(id)) return;
  if (g.coins < item.cost) { sfx.denied(); say(g, `Not enough coins for the ${item.name}.`); return; }
  g.coins -= item.cost;
  ownedList.push(id);
  equip(kind, id);
  sfx.coin();
  say(g, `${item.name} is yours and in use.`);
}

function equip(kind, id) {
  if (kind === 'rod') g.rodId = id;
  if (kind === 'line') g.lineId = id;
  if (kind === 'lure') g.lureId = id;
}

function handleAction(action) {
  const [verb, a, b] = action.split(':');
  if (verb === 'panel') g.panel = g.panel === a ? null : a;
  else if (verb === 'close') g.panel = null;
  else if (verb === 'sell') {
    const total = bucketValue(g);
    if (total > 0) {
      sellBucket(g);
      sfx.coin();
      say(g, `Sold the bucket for ${total} coins. The stall keeper nods approval.`);
    }
  } else if (verb === 'buy') buy(a, b);
  else if (verb === 'equip') { equip(a, b); say(g, 'Gear changed. The next cast will feel it.'); }
  else if (verb === 'spot') {
    g.spotId = a;
    g.panel = null;
    banner(g, SPOTS.find((s) => s.id === a).name, 2);
  } else if (verb === 'buyspot') {
    const spot = SPOTS.find((s) => s.id === a);
    if (g.coins >= spot.cost) {
      g.coins -= spot.cost;
      g.owned.spots.push(spot.id);
      g.spotId = spot.id;
      g.panel = null;
      sfx.coin();
      banner(g, spot.name, 2.2);
    } else sfx.denied();
  } else if (verb === 'wait') {
    g.hour = Number(a);
    g.panel = null;
    say(g, 'You wait, watching the light change on the water.');
  }
}

const input = attachInput(canvas, g, {
  press() {
    if (g.panel) return;
    if (g.mode === 'fighting') g.reeling = true;
    else pressAction(g);
  },
  release() {
    if (g.mode === 'fighting') g.reeling = false;
    else releaseAction(g);
  },
  click(x, y) {
    const hit = buttons.find((btn) => x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h);
    if (hit) { handleAction(hit.action); return true; }
    return false;
  },
  togglePanel(name) {
    g.panel = name === null || g.panel === name ? null : name;
  },
  waitNext() {
    const marks = [5.5, 11, 17.5, 19.5, 21.5, 23.5];
    const next = marks.find((mark) => mark > g.hour + 0.05) || 23.5;
    g.hour = Math.min(22.9, next);
    say(g, 'Time passes. The light, and the fish, change with it.');
  },
});

let last = performance.now();
let gullTimer = 9;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const frozen = params.has('shot');
  if (!frozen) {
    g.time += dt;
    if (g.mode === 'fighting') g.reeling = input.isHeld();
    updateFishing(g, dt);
    g.ripples = g.ripples.filter((r) => g.time - r.born < r.life);
    g.splashes = g.splashes.filter((s) => g.time - s.born < s.life);
    if (g.daySummary) {
      const summary = g.daySummary;
      g.daySummary = null;
      banner(g, `Day ${summary.day} done — ${summary.caught} fish, ${summary.earned} coins`, 4);
      say(g, 'A new dawn. The bucket is empty and the lake is full.', 5);
    }
    gullTimer -= dt;
    if (gullTimer <= 0) { gullTimer = 14 + g.rng.next() * 18; sfx.gull(); }
  }
  const rod = drawScene(ctx, g);
  drawCast(ctx, g, rod);
  buttons = drawUi(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
