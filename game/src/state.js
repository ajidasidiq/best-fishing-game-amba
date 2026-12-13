// The whole game state in one object: the day, the purse, the bucket,
// the log book, owned gear and where the angler is standing. Mechanics in
// fishing.js mutate it; scene.js and ui.js only read it.

import { SPOTS, RODS, LINES, LURES, phaseForHour } from './config.js';
import { fishValue } from './fish-art.js';

export function newGame(rng) {
  return {
    rng,
    mode: 'idle',            // idle | charging | flying | waiting | nibble | take | fighting | landed | panel
    panel: null,             // null | 'ledger' | 'spots' | 'log'
    time: 0,                 // seconds since load, drives animation
    day: 1,
    hour: 17.2,              // golden hour on day one: the lake at its best
    coins: 40,
    spotId: 'pier',
    rodId: 'willow',
    lineId: 'twine',
    lureId: 'worm',
    owned: { spots: ['pier'], rods: ['willow'], lines: ['twine'], lures: ['worm'] },
    bucket: [],              // today's unsold fish {species, kg, value}
    soldToday: 0,
    caughtToday: 0,
    caughtTotal: 0,
    bestToday: null,
    log: {},                 // speciesId -> {count, bestKg}
    message: '',
    messageUntil: 0,
    banner: '',
    bannerUntil: 0,
    aim: 0.62,               // cast aim, 0 low .. 1 high
    charge: 0,
    cast: null,              // live cast/fight object, see fishing.js
    ripples: [],
    splashes: [],
    gulls: [],
    clouds: [],
    reeds: [],
    stars: [],
    daySummary: null,
  };
}

export const spotOf = (g) => SPOTS.find((s) => s.id === g.spotId);
export const rodOf = (g) => RODS.find((r) => r.id === g.rodId);
export const lineOf = (g) => LINES.find((l) => l.id === g.lineId);
export const lureOf = (g) => LURES.find((l) => l.id === g.lureId);
export const phaseOf = (g) => phaseForHour(g.hour);

export function bucketValue(g) {
  return g.bucket.reduce((sum, f) => sum + f.value, 0);
}

export function say(g, text, seconds = 3.2) {
  g.message = text;
  g.messageUntil = g.time + seconds;
}

export function banner(g, text, seconds = 2.6) {
  g.banner = text;
  g.bannerUntil = g.time + seconds;
}

export function recordCatch(g, speciesId, kg) {
  const entry = { species: speciesId, kg, value: fishValue(speciesId, kg) };
  g.bucket.push(entry);
  g.caughtToday += 1;
  g.caughtTotal += 1;
  if (!g.bestToday || entry.value > g.bestToday.value) g.bestToday = entry;
  const log = g.log[speciesId] || { count: 0, bestKg: 0 };
  log.count += 1;
  log.bestKg = Math.max(log.bestKg, kg);
  g.log[speciesId] = log;
  return entry;
}

export function sellBucket(g) {
  const total = bucketValue(g);
  g.coins += total;
  g.soldToday += total;
  g.bucket = [];
  return total;
}

// Time passes with every cast and while waiting; at 23:00 the day ends,
// the bucket is sold at the pier stall and a new dawn begins.
export function advanceClock(g, hours) {
  g.hour += hours;
  if (g.hour >= 23) {
    const sold = sellBucket(g);
    g.daySummary = { day: g.day, caught: g.caughtToday, earned: g.soldToday, soldAtClose: sold };
    g.day += 1;
    g.hour = 5.4;
    g.caughtToday = 0;
    g.soldToday = 0;
    g.bestToday = null;
    return true;
  }
  return false;
}

export function clockLabel(g) {
  const h = Math.floor(g.hour);
  const m = Math.floor((g.hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function seedScenery(g) {
  const rng = g.rng;
  g.clouds = Array.from({ length: 7 }, () => ({
    x: rng.range(-100, 1380), y: rng.range(36, 210), s: rng.range(0.6, 1.7), v: rng.range(2, 7),
  }));
  g.stars = Array.from({ length: 130 }, () => ({
    x: rng.range(0, 1280), y: rng.range(0, 400), r: rng.range(0.6, 1.9), tw: rng.range(0, 6.28),
  }));
  g.reeds = Array.from({ length: 46 }, (_, i) => ({
    x: 30 + i * 28 + rng.range(-9, 9), h: rng.range(38, 96), lean: rng.range(-0.14, 0.14), phase: rng.range(0, 6.28),
  }));
  g.gulls = Array.from({ length: 4 }, () => ({
    x: rng.range(0, 1280), y: rng.range(70, 230), v: rng.range(14, 30), phase: rng.range(0, 6.28),
  }));
}
