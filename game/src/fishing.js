// The fishing itself: charging a cast, reading nibbles against the real
// take, and the fight — reeling against surges, watching line tension,
// keeping enough strain that the hook holds but never so much it snaps.

import { VIEW, SPECIES } from './config.js';
import { spotOf, rodOf, lineOf, lureOf, phaseOf, say, banner, recordCatch, advanceClock } from './state.js';
import { rodGeometry, ANGLER } from './scene.js';
import { sfx } from './audio.js';

const WL = VIEW.waterline;
// Where in the water column each species feeds: 0 surface, 1 bottom.
const FEED_DEPTH = { dace: 0.25, perch: 0.4, goby: 0.9, trout: 0.15, bass: 0.5, pike: 0.45, catfish: 0.95, eel: 0.8, koi: 0.2, sturgeon: 1.0 };

export function addRipple(g, x, y, size = 46, life = 1.5) {
  g.ripples.push({ x, y, size, life, born: g.time });
}
export function addSplash(g, x, y, power = 130, drops = 16) {
  g.splashes.push({ x, y, power, drops, life: 0.75, born: g.time });
}

function pickSpecies(g) {
  const spot = spotOf(g);
  const phase = phaseOf(g);
  const lure = lureOf(g);
  const rows = spot.table[phase.id] || spot.table.day;
  const entries = rows.map(([id, w]) => {
    const sp = SPECIES[id];
    let weight = w;
    if (sp.likes.includes(lure.id)) weight *= 2.1;
    // A lure at the wrong depth simply never meets the fish.
    const depthGap = Math.abs(FEED_DEPTH[id] - Math.min(1, lure.sink * 0.75));
    weight *= Math.max(0.12, 1 - depthGap * 0.95);
    return { value: id, weight };
  });
  return g.rng.weighted(entries);
}

function rollWeight(g, speciesId) {
  const sp = SPECIES[speciesId];
  const t = Math.pow(g.rng.next(), 1.7); // small fish are common, giants are not
  return +(sp.minKg + t * (sp.maxKg - sp.minKg)).toFixed(2);
}

export function pressAction(g) {
  if (g.panel) return;
  if (g.mode === 'idle') {
    g.mode = 'charging';
    g.charge = 0;
    g.chargeDir = 1;
  } else if (g.mode === 'waiting') {
    strike(g);
  } else if (g.mode === 'landed') {
    g.mode = 'idle';
    g.cast = null;
  }
}

export function releaseAction(g) {
  if (g.mode !== 'charging') return;
  const rod = rodOf(g);
  const lure = lureOf(g);
  const power = 0.25 + g.charge * 0.75;
  const reach = power * rod.cast * lure.fly;
  const targetX = Math.min(1185, 470 + reach * 640);
  const rodGeo = rodGeometry(g);
  g.cast = {
    phase: 'flying',
    t: 0,
    fromX: rodGeo.tipX, fromY: rodGeo.tipY,
    targetX,
    bobberX: rodGeo.tipX, bobberY: rodGeo.tipY,
    lureDepth: 0,
    fish: null,
    tension: 0,
    waitTimer: 0,
    interestIn: 0,
    nibblesLeft: 0,
    nibbleTimer: 0,
    takeTimer: 0,
    dip: 0,
    message: '',
  };
  g.mode = 'flying';
  g.charge = 0;
  sfx.cast();
  advanceClock(g, 0.14);
}

function strike(g) {
  const c = g.cast;
  if (!c) return;
  sfx.strike();
  if (c.phase === 'take' && c.fish) {
    // Hooked. The fight begins with the fish where it took the bait.
    c.phase = 'fighting';
    g.mode = 'fighting';
    c.tension = 0.34;
    c.stamina = 0.55 + SPECIES[c.fish.species].fight * 0.5 + c.fish.kg * 0.05;
    c.surgeState = 'calm';
    c.surgeTimer = g.rng.range(1.6, 3.2);
    c.slackTimer = 0;
    c.overTimer = 0;
    c.fish.vx = 60;
    addSplash(g, c.fish.x, WL + 4, 170, 22);
    banner(g, 'Hooked!', 1.4);
    sfx.take();
  } else if (c.phase === 'nibble' || c.phase === 'approach') {
    say(g, 'Too soon — that was only a nibble. The fish spooked.');
    endCast(g, 'idle');
  } else {
    say(g, 'Reeled in empty. Watch the bobber: strike on the plunge, not the dips.');
    endCast(g, 'idle');
  }
}

function endCast(g, mode) {
  g.cast = null;
  g.mode = mode;
  g.reeling = false;
}

function landFish(g) {
  const c = g.cast;
  const entry = recordCatch(g, c.fish.species, c.fish.kg);
  c.phase = 'landed';
  c.landedEntry = entry;
  c.landedAt = g.time;
  g.mode = 'landed';
  g.reeling = false;
  addSplash(g, ANGLER.x + 150, WL + 6, 220, 30);
  sfx.leap();
  setTimeout(() => sfx.landed(), 240);
  advanceClock(g, 0.1);
}

function loseFish(g, reason) {
  if (reason === 'snap') { sfx.snap(); banner(g, 'Line snapped!', 1.8); say(g, 'Too much strain. Ease off while it surges.'); }
  if (reason === 'slip') { banner(g, 'Hook slipped!', 1.8); say(g, 'Slack line lets the hook fall out. Keep gentle tension.'); }
  if (reason === 'snag') { banner(g, 'Snagged!', 1.8); say(g, 'The line caught in the weeds. Reel steady, not slack.'); }
  endCast(g, 'idle');
}

export function updateFishing(g, dt) {
  // Ambient fish shadows cruise the water whether you fish or not.
  if (!g.ambient) g.ambient = [];
  if (g.ambient.length < 5 && g.rng.chance(dt * 0.5)) {
    const ids = ['dace', 'perch', 'goby', 'trout'];
    g.ambient.push({
      species: g.rng.pick(ids), x: g.rng.range(480, 1200), y: WL + g.rng.range(46, 190),
      vx: g.rng.range(-26, 26) || 18, wiggle: g.rng.range(0, 6),
    });
  }
  for (const a of g.ambient) {
    a.x += a.vx * dt;
    a.wiggle += dt * (4 + Math.abs(a.vx) * 0.12);
    if (a.x < 420) a.vx = Math.abs(a.vx);
    if (a.x > 1240) a.vx = -Math.abs(a.vx);
  }

  if (g.mode === 'charging') {
    g.charge += g.chargeDir * dt * 0.85;
    if (g.charge >= 1) { g.charge = 1; g.chargeDir = -1; }
    if (g.charge <= 0) { g.charge = 0; g.chargeDir = 1; }
    return;
  }
  const c = g.cast;
  if (!c) return;
  const lure = lureOf(g);
  const spot = spotOf(g);

  if (c.phase === 'flying') {
    c.t += dt / 0.95;
    const t = Math.min(1, c.t);
    c.bobberX = c.fromX + (c.targetX - c.fromX) * t;
    const arc = Math.sin(t * Math.PI) * (150 + g.aim * 130);
    c.bobberY = c.fromY + (WL - 2 - c.fromY) * t - arc;
    if (t >= 1) {
      c.phase = 'waiting';
      g.mode = 'waiting';
      c.bobberY = WL - 2;
      const nightBonus = phaseOf(g).id === 'night' && lure.nightBite ? lure.nightBite : 1;
      c.interestIn = g.rng.range(1.6, 4.6) / (lure.bite * nightBonus);
      addRipple(g, c.bobberX, WL + 3, 60, 1.6);
      addSplash(g, c.bobberX, WL, 80, 10);
      sfx.plip();
    }
    return;
  }

  if (g.mode === 'waiting') {
    // The lure sinks toward its working depth; the bobber rides the waves.
    const maxDepth = Math.min(1, lure.sink * 0.8) * spot.depthM * 21;
    c.lureDepth = Math.min(maxDepth, c.lureDepth + dt * 26 * lure.sink + dt * 3);
    c.dip = Math.max(0, c.dip - dt * 2.4);
    c.bobberY = WL - 2 + Math.sin(g.time * 2.1 + c.bobberX) * 2 + c.dip * 13;

    if (c.phase === 'waiting') {
      c.interestIn -= dt;
      if (c.interestIn <= 0) {
        const species = pickSpecies(g);
        c.fish = {
          species, kg: rollWeight(g, species),
          x: c.bobberX + g.rng.range(120, 260) * (g.rng.chance(0.5) ? 1 : -1),
          y: WL + 30 + FEED_DEPTH[species] * 150,
          wiggle: 0,
        };
        c.fish.x = Math.max(430, Math.min(1230, c.fish.x));
        c.phase = 'approach';
        c.nibblesLeft = g.rng.int(1, 3);
        c.nibbleTimer = g.rng.range(0.9, 1.7);
      }
    } else if (c.phase === 'approach' || c.phase === 'nibble') {
      const f = c.fish;
      const tx = c.bobberX + Math.sin(g.time * 0.7) * 26;
      const ty = WL + 26 + FEED_DEPTH[f.species] * 120;
      f.x += (tx - f.x) * Math.min(1, dt * 0.85);
      f.y += (ty - f.y) * Math.min(1, dt * 0.85);
      f.wiggle += dt * 7;
      c.nibbleTimer -= dt;
      if (c.nibbleTimer <= 0) {
        if (c.nibblesLeft > 0) {
          c.nibblesLeft -= 1;
          c.phase = 'nibble';
          c.dip = 0.45;               // a small, lying dip
          c.nibbleTimer = g.rng.range(0.8, 1.9);
          addRipple(g, c.bobberX, WL + 3, 34, 1.1);
          sfx.nibble();
        } else {
          c.phase = 'take';
          c.dip = 1.6;                // the real plunge
          c.takeTimer = 0.95;
          addRipple(g, c.bobberX, WL + 3, 78, 1.5);
          addSplash(g, c.bobberX, WL, 110, 14);
          sfx.take();
        }
      }
    } else if (c.phase === 'take') {
      c.dip = 1.6;
      c.takeTimer -= dt;
      if (c.fish) c.fish.wiggle += dt * 12;
      if (c.takeTimer <= 0) {
        if (g.rng.chance(0.4)) say(g, 'It took the bait and left. Strike the moment the bobber plunges.');
        else say(g, 'Missed it. The plunge is the signal — dips are lies.');
        endCast(g, 'idle');
      }
    }
    return;
  }

  if (g.mode === 'fighting') {
    const f = c.fish;
    const sp = SPECIES[f.species];
    const line = lineOf(g);
    const rod = rodOf(g);
    f.wiggle += dt * (9 + sp.fight * 5);

    // Surge cycle: calm, a visible gather, then the run.
    c.surgeTimer -= dt;
    if (c.surgeState === 'calm' && c.surgeTimer <= 0) {
      c.surgeState = 'gather';
      c.surgeTimer = 0.75;
      addRipple(g, f.x, WL + 3, 70, 1.2);
    } else if (c.surgeState === 'gather' && c.surgeTimer <= 0) {
      c.surgeState = 'surge';
      c.surgeTimer = g.rng.range(0.9, 1.5);
      c.surgeDir = f.x > 900 || g.rng.chance(0.72) ? 1 : -1;
      addSplash(g, f.x, WL + 2, 150, 18);
      sfx.leap();
    } else if (c.surgeState === 'surge' && c.surgeTimer <= 0) {
      c.surgeState = 'calm';
      c.surgeTimer = g.rng.range(1.5, 3.1) / (0.6 + sp.fight * 0.5);
    }
    const surging = c.surgeState === 'surge';

    // Fish movement: pulls away, deeper when strong, toward the pier when tired.
    const pull = sp.fight * (26 + f.kg * 7) * (surging ? 2.6 : 1) * Math.min(1, c.stamina + 0.25);
    f.x += pull * dt * (surging ? c.surgeDir : 1);
    f.y += ((WL + 44 + FEED_DEPTH[f.species] * 130 + (surging ? 26 : 0)) - f.y) * Math.min(1, dt * 1.6);
    if (f.x > 1215) f.x = 1215;

    // Tension: reeling loads the line, easing sheds it. A surge multiplies
    // the load — that is the read the whole fight turns on.
    if (g.reeling) {
      const load = (0.16 + sp.fight * 0.14 + f.kg * 0.012) * (surging ? 2.5 : 1) / line.strength;
      c.tension += load * dt * 2.1;
      const gain = (46 + rod.control * 30) * (1.15 - Math.min(0.75, c.tension)) * (surging ? 0.25 : 1);
      f.x -= gain * dt;
      c.stamina -= dt * (0.055 + c.tension * 0.085) * rod.control;
      if (g.rng.chance(dt * 14)) sfx.reelClick(c.tension > 0.6);
    } else {
      c.tension -= dt * (surging ? 0.34 : 0.62);
      c.stamina += dt * 0.012; // it catches its breath while you rest
    }
    c.tension = Math.max(0, Math.min(1.25, c.tension));
    if (c.tension > 0.82 && g.rng.chance(dt * 3)) sfx.strain();

    // Failure edges: snapped line, slipped hook, snagged weeds.
    if (c.tension >= 1) {
      c.overTimer += dt;
      if (c.overTimer > 0.38) return loseFish(g, 'snap');
    } else c.overTimer = Math.max(0, c.overTimer - dt * 2);
    if (c.tension < 0.05 && !g.reeling) {
      c.slackTimer += dt;
      if (c.slackTimer > 2.6 && g.rng.chance(dt * 0.55)) return loseFish(g, 'slip');
      if (spot.snag > 0 && c.slackTimer > 1.6 && g.rng.chance(dt * spot.snag * 0.8)) return loseFish(g, 'snag');
    } else c.slackTimer = 0;

    // Close and tired: it comes over the side in a leap.
    if (f.x <= 428 && c.stamina < 0.62) return landFish(g);
    if (f.x < 400) f.x = 400;
    return;
  }
}
