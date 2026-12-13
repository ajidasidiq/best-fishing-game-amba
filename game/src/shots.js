// Deterministic demo poses for screenshots (?shot=cover|fight|ledger|spots).
// Each pose is real game state rendered by the real code — the same scenes
// a player reaches, arranged so the lake shows its best side.

import { recordCatch } from './state.js';

function stockBucket(g, list) {
  for (const [species, kg] of list) recordCatch(g, species, kg);
}

function fightingPose(g, species, kg, x, tension, surgeState) {
  g.mode = 'fighting';
  g.reeling = true;
  g.cast = {
    phase: 'fighting',
    fish: { species, kg, x, y: 512, wiggle: 2.4, vx: 0 },
    tension,
    stamina: 0.55,
    surgeState,
    surgeTimer: 1,
    surgeDir: 1,
    slackTimer: 0,
    overTimer: 0,
    dip: 0,
    bobberX: x, bobberY: 450,
    lureDepth: 60,
  };
  g.ripples.push({ x, y: 456, size: 92, life: 1.6, born: g.time - 0.5 });
  g.ripples.push({ x: x - 40, y: 458, size: 60, life: 1.4, born: g.time - 0.9 });
  g.splashes.push({ x, y: 452, power: 190, drops: 24, life: 0.75, born: g.time - 0.28 });
}

export function applyShotPose(g, name) {
  g.time = 12.4;
  if (name === 'cover') {
    g.hour = 17.6;
    g.coins = 214;
    stockBucket(g, [['perch', 0.82], ['dace', 0.31], ['trout', 1.24], ['perch', 0.64], ['bass', 1.7]]);
    g.caughtToday = 7;
    g.soldToday = 96;
    fightingPose(g, 'trout', 1.92, 806, 0.68, 'surge');
    g.banner = '';
    g.message = '';
  } else if (name === 'fight') {
    g.hour = 19.6;
    g.spotId = 'rocks';
    g.owned.spots = ['pier', 'marsh', 'rocks'];
    g.rodId = 'ash'; g.owned.rods = ['willow', 'ash'];
    g.lineId = 'silk'; g.owned.lines = ['twine', 'silk'];
    g.lureId = 'fly'; g.owned.lures = ['worm', 'spoon', 'fly'];
    g.coins = 388;
    stockBucket(g, [['trout', 1.5], ['trout', 0.9], ['perch', 0.7], ['dace', 0.28]]);
    g.caughtToday = 9;
    fightingPose(g, 'koi', 2.46, 902, 0.87, 'gather');
  } else if (name === 'ledger') {
    g.hour = 17.4;
    g.coins = 326;
    g.owned.rods = ['willow', 'ash'];
    g.rodId = 'ash';
    stockBucket(g, [['perch', 0.82], ['trout', 1.64], ['dace', 0.31], ['bass', 2.1], ['perch', 0.55], ['pike', 2.8]]);
    g.caughtToday = 11;
    g.soldToday = 184;
    g.panel = 'ledger';
    g.mode = 'idle';
  } else if (name === 'spots') {
    g.hour = 21.7;
    g.spotId = 'rocks';
    g.owned.spots = ['pier', 'marsh', 'rocks'];
    g.owned.lures = ['worm', 'spoon', 'fly', 'glow'];
    g.lureId = 'glow';
    g.owned.rods = ['willow', 'ash'];
    g.rodId = 'ash';
    g.owned.lines = ['twine', 'silk'];
    g.lineId = 'silk';
    g.coins = 512;
    stockBucket(g, [['eel', 1.3], ['koi', 1.8], ['catfish', 3.4]]);
    g.caughtToday = 6;
    g.panel = 'spots';
    g.mode = 'idle';
  }
  return g;
}
